// Генерирует учебные PDF-счета из данных заявки.
//   npm run invoice:pdf
// Результат: public/materials/invoice-demo.pdf (исходная заявка, 9 позиций)
//            public/materials/invoice-demo-proposal.pdf (синтетический сценарий C/D, 10 позиций)
// Текст в PDF настоящий (не картинка): шрифт Inter встраивается, кириллица копируется и ищется.
import { readFileSync, createWriteStream, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const order = JSON.parse(readFileSync(join(root, 'src/data/order.json'), 'utf8'));
const synthetic10 = JSON.parse(readFileSync(join(root, 'src/data/synthetic-item-10.json'), 'utf8'));
const fonts = join(root, 'scripts/fonts');
const outDir = join(root, 'public/materials');
mkdirSync(outDir, { recursive: true });

const COLORS = { ink: '#182230', muted: '#667085', line: '#E4E7EC', head: '#EAEEF3', warnBg: '#FEF3D9', warnLine: '#F2C46D' };
const plain = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rub = (kopecks) => plain.format(kopecks / 100);

function lineTotal(item) {
  if (item.status !== 'matched' || item.unitPriceKopecks === null) return null;
  const total = item.unitPriceKopecks * item.quantity;
  if (item.lineTotalKopecks !== null && item.lineTotalKopecks !== total) {
    throw new Error(`Позиция ${item.id}: сумма в данных ${item.lineTotalKopecks} ≠ ${total}`);
  }
  return total;
}

function buildInvoice({ file, title, number, warning, items, expectedTotal, notes }) {
  const priced = items.filter((item) => lineTotal(item) !== null);
  const total = priced.reduce((sum, item) => sum + lineTotal(item), 0);
  if (total !== expectedTotal) throw new Error(`${file}: итог ${total} не совпадает с ожидаемым ${expectedTotal}`);

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 56, bottom: 56, left: 56, right: 56 },
    lang: 'ru-RU',
    info: {
      Title: `${title} ${number} к заявке №${order.number}`,
      Author: 'Поставка — учебный прототип кабинета покупателя',
      Subject: 'Учебный документ. Вымышленные реквизиты. Не для реальных платежей.',
      Keywords: 'учебный счёт, демо, не для оплаты',
    },
    displayTitle: true,
    pdfVersion: '1.7',
  });
  doc.registerFont('regular', join(fonts, 'Inter-Regular.otf'));
  doc.registerFont('medium', join(fonts, 'Inter-Medium.otf'));
  doc.registerFont('semibold', join(fonts, 'Inter-SemiBold.otf'));
  doc.registerFont('bold', join(fonts, 'Inter-Bold.otf'));
  doc.pipe(createWriteStream(join(outDir, file)));

  const left = doc.page.margins.left;
  const width = doc.page.width - left - doc.page.margins.right;

  doc.font('bold').fontSize(24).fillColor(COLORS.ink).text(title.toUpperCase(), left, 56);
  doc.moveDown(0.2);
  doc.font('semibold').fontSize(11).text(`${number} / Заявка №${order.number}`);

  // Предупреждение.
  const warnY = doc.y + 12;
  doc.font('semibold').fontSize(10.5);
  const warnH = doc.heightOfString(warning, { width: width - 24 }) + 24;
  doc.save().rect(left, warnY, width, warnH).fillAndStroke(COLORS.warnBg, COLORS.warnLine).restore();
  doc.fillColor(COLORS.ink).text(warning, left + 12, warnY + 12, { width: width - 24 });

  // Стороны.
  doc.font('regular').fontSize(10).fillColor(COLORS.ink);
  doc.text('Поставщик: ООО Учебный поставщик (вымышленная организация).', left + 6, warnY + warnH + 12, { lineGap: 2 });
  doc.text(`Плательщик: ${order.payer.name}`, { lineGap: 2 });
  doc.text(`Тестовые ИНН ${order.payer.inn} / КПП ${order.payer.kpp}`, { lineGap: 2 });
  doc.text(`${order.payer.address} / ${order.payer.email}`, { lineGap: 2 });
  doc.text('Банковские реквизиты не указаны: документ учебный.', { lineGap: 2 });

  // Таблица.
  const cols = [
    { key: 'n', label: '№', w: 28, align: 'left' },
    { key: 'name', label: 'Товар поставщика', w: width - 28 - 54 - 78 - 86, align: 'left' },
    { key: 'qty', label: 'Кол-во', w: 54, align: 'left' },
    { key: 'price', label: 'Цена, руб.', w: 78, align: 'right' },
    { key: 'sum', label: 'Сумма, руб.', w: 86, align: 'right' },
  ];
  let y = doc.y + 14;
  const pad = 8;
  doc.save().rect(left, y, width, 26).fill(COLORS.head).restore();
  let x = left;
  doc.font('semibold').fontSize(9.5).fillColor(COLORS.ink);
  for (const col of cols) {
    doc.text(col.label, x + pad, y + 8, { width: col.w - pad * 2, align: col.align });
    x += col.w;
  }
  y += 26;

  doc.font('regular').fontSize(9.5);
  priced.forEach((item, index) => {
    const name = item.isSynthetic ? `${item.supplierName} (демо-данные)` : item.supplierName;
    const values = {
      n: String(index + 1),
      name,
      qty: `${item.quantity} ${item.unit}`,
      price: rub(item.unitPriceKopecks),
      sum: rub(lineTotal(item)),
    };
    const nameHeight = doc.heightOfString(name, { width: cols[1].w - pad * 2 });
    const rowH = Math.max(24, nameHeight + 12);
    x = left;
    for (const col of cols) {
      doc.fillColor(COLORS.ink).text(values[col.key], x + pad, y + 6, { width: col.w - pad * 2, align: col.align });
      x += col.w;
    }
    y += rowH;
    doc.save().moveTo(left, y).lineTo(left + width, y).lineWidth(0.6).strokeColor(COLORS.line).stroke().restore();
  });

  // Итог.
  y += 14;
  doc.font('bold').fontSize(17).fillColor(COLORS.ink).text(`Итого к оплате: ${rub(total)} руб.`, left, y, { width, align: 'right' });
  doc.moveDown(0.6);
  doc.font('regular').fontSize(9.5).fillColor(COLORS.ink);
  doc.text('Учебная сумма; отдельное начисление НДС не предусмотрено.', left + 6, doc.y, { width: width - 12 });
  for (const note of notes) {
    doc.moveDown(0.6);
    doc.text(note, { width: width - 12, lineGap: 2 });
  }

  // Колонтитул.
  // Колонтитул пишется ниже поля страницы: убираем нижнее поле, чтобы не создалась новая страница.
  doc.page.margins.bottom = 0;
  const footerY = doc.page.height - 44;
  doc.font('regular').fontSize(8.5).fillColor(COLORS.muted);
  doc.text('Учебный документ / Вымышленные реквизиты / Не для реальных платежей', left, footerY, { lineBreak: false });
  doc.text('1', left, footerY, { width, align: 'right', lineBreak: false });

  doc.end();
  console.log(`✓ ${file}: ${priced.length} поз., итог ${rub(total)} руб.`);
}

const pending = order.items.filter((item) => item.status !== 'matched');
const pendingText = pending.map((item) => `Позиция ${item.id}: ${item.clientName}, ${item.quantity} ${item.unit} — ожидает подбора, в счёт и итог не включена.`);

buildInvoice({
  file: 'invoice-demo.pdf',
  title: 'Учебный счёт',
  number: order.invoice.number,
  warning: 'ВЫМЫШЛЕННЫЕ ДАННЫЕ. НЕ ДЛЯ РЕАЛЬНЫХ ПЛАТЕЖЕЙ.',
  items: order.items,
  expectedTotal: order.totalKopecks,
  notes: [
    ...pendingText,
    `В счёт включены только ${order.processedCount} подобранных позиций из ${order.totalCount}. Сроки отгрузки по каждой позиции указаны в кабинете покупателя. Статус оплаты: не оплачено.`,
  ],
});

const proposalItems = order.items.map((item) => (item.id === synthetic10.id ? synthetic10 : item));
const proposalTotal = proposalItems.reduce((sum, item) => sum + (lineTotal(item) ?? 0), 0);
buildInvoice({
  file: 'invoice-demo-proposal.pdf',
  title: 'Демо-счёт',
  number: `${order.invoice.number}-2`,
  warning: 'ДЕМОНСТРАЦИОННЫЙ СЦЕНАРИЙ. ВЫМЫШЛЕННЫЕ ДАННЫЕ. НЕ ДЛЯ РЕАЛЬНЫХ ПЛАТЕЖЕЙ.',
  items: proposalItems,
  expectedTotal: proposalTotal,
  notes: [
    `Позиция 10 заполнена синтетическими данными для демонстрации сценариев «Согласование» и «Обработка завершена». В исходной заявке её цена и товар поставщика не определены.`,
    `Документ заменяет учебный счёт ${order.invoice.number} только в демонстрационных сценариях. Сроки отгрузки по каждой позиции указаны в кабинете покупателя.`,
  ],
});

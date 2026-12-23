/**
 * Загружает PDF и проверяет, что пришёл именно PDF.
 * Без проверки при неверном пути хостинг может отдать HTML-страницу,
 * и покупатель скачал бы «битый» счёт.
 */
const cache = new Map<string, Promise<Blob>>();

export class InvoiceLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvoiceLoadError';
  }
}

async function fetchPdf(url: string): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(url, { cache: 'no-cache' });
  } catch {
    throw new InvoiceLoadError('Нет соединения с сервером');
  }
  if (!response.ok) {
    throw new InvoiceLoadError(`Сервер вернул ошибку ${response.status}`);
  }
  const blob = await response.blob();
  const header = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  const signature = String.fromCharCode(...header);
  if (signature !== '%PDF-') {
    throw new InvoiceLoadError('Файл счёта повреждён или не найден');
  }
  return new Blob([blob], { type: 'application/pdf' });
}

export function loadPdf(url: string): Promise<Blob> {
  const cached = cache.get(url);
  if (cached) return cached;
  const promise = fetchPdf(url).catch((error: unknown) => {
    cache.delete(url);
    throw error;
  });
  cache.set(url, promise);
  return promise;
}

/** Скачивание через временную ссылку на Blob: имя файла задаём сами. */
export function saveBlob(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
}

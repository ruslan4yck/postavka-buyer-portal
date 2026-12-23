/** Intl для ru-RU ставит неразрывные пробелы; в проверках сравниваем с обычными. */
export function spaces(value: string | null | undefined): string {
  return (value ?? '').replace(/[\u00a0\u202f]/g, ' ');
}

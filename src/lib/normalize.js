// Sanity añade metadatos invisibles en la vista previa. Limpiar solo valores de control.
export function stripStega(value) {
  return typeof value === 'string' ? value.replace(/[\u200B-\u200D\uFEFF]/g, '').trim() : '';
}

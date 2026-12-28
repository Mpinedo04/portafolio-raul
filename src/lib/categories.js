import { stripStega } from './normalize.js';

export const equipmentCategories = [
  { value: 'video_camaras', title: '🎥 Cámaras', label: 'Cámaras', group: 'video' },
  { value: 'video_objetivos', title: '🔭 Objetivos', label: 'Objetivos', group: 'video' },
  { value: 'video_accesorios', title: '📎 Accesorios de Vídeo', label: 'Accesorios de Vídeo', group: 'video' },
  { value: 'sonido_microfonos', title: '🎙️ Micrófonos', label: 'Micrófonos', group: 'sonido' },
  { value: 'sonido_grabadoras', title: '🎛️ Grabadoras', label: 'Grabadoras', group: 'sonido' },
  { value: 'sonido_accesorios', title: '🎧 Accesorios de Sonido', label: 'Accesorios de Sonido', group: 'sonido' },
  { value: 'iluminacion_focos', title: '💡 Focos', label: 'Focos / Luces', group: 'iluminacion' },
  {
    value: 'iluminacion_accesorios',
    title: '🔦 Accesorios de Iluminación',
    label: 'Accesorios de Iluminación',
    group: 'iluminacion',
  },
  { value: 'extras_croma', title: '🟩 Croma / Fondos', label: 'Croma / Fondos', group: 'extras' },
  { value: 'extras_otros', title: '📦 Otros', label: 'Otros', group: 'extras' },
];

export const softwareCategories = [
  { value: 'video', title: 'Edición de Vídeo' },
  { value: 'audio', title: 'Audio / Sonido' },
  { value: 'design', title: 'Edición Fotográfica / Diseño' },
  { value: 'vfx', title: 'Efectos Visuales / Animación' },
  { value: 'other', title: 'Otros' },
];

export function equipmentCategory(raw) {
  const key = stripStega(raw).toLowerCase();
  return (
    equipmentCategories.find(({ value }) => value === key) ??
    equipmentCategories.find(({ value }) => value === 'extras_otros')
  );
}

export function groupSoftware(software) {
  const groups = new Map(softwareCategories.map(({ value, title }) => [value, { value, title, items: [] }]));
  for (const item of software) {
    const key = stripStega(item.category).toLowerCase();
    const group = groups.get(key) ?? groups.get('other');
    group.items.push(item);
  }
  return [...groups.values()].filter((group) => group.items.length > 0);
}

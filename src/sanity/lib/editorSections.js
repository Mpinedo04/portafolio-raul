// Cada vista selecciona grupos visuales del formulario, sin cambiar las rutas de los campos.
export const editorSections = {
  settings: {
    'section-settings': ['globalIdentity', 'globalSocial', 'globalFooter', 'globalStyle'],
    'projects-header': ['portfolioHeader'],
    'projects-propios-header': ['propiosHeader'],
    'projects-externos-header': ['externosHeader'],
    'contact-email': ['sharedEmail'],
  },
  workstation: {
    'equipment-header': ['equipmentHeader'],
    'equipment-workstation': ['hardware'],
  },
};

export function visibleMembers(type, paneId, members) {
  const sections = editorSections[type]?.[paneId];
  if (!sections) return members;
  const selected = members.filter(
    (member) => member.kind === 'error' || (member.kind === 'fieldSet' && sections.includes(member.fieldSet.name)),
  );
  return selected.some((member) => member.kind === 'fieldSet') ? selected : members;
}

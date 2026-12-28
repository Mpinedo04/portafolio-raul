import { useState } from 'react';
import { usePaneRouter } from 'sanity/structure';
import { visibleMembers } from './editorSections.js';

const sharedContent = {
  settings: 'la configuración global, las cabeceras de proyectos y el correo de contacto',
  workstation: 'la cabecera de Equipo y los componentes de la estación de edición',
};

export default function SharedDocumentInput(props) {
  const { routerPanesState, groupIndex, siblingIndex } = usePaneRouter();
  const paneId = routerPanesState[groupIndex]?.[siblingIndex]?.id;
  const [expandedPane, setExpandedPane] = useState(null);
  const type = props.schemaType.name;
  const selected = visibleMembers(type, paneId, props.members);

  // Fuera de la estructura (por ejemplo, en Presentation) se conserva el formulario completo.
  if (selected === props.members) return props.renderDefault(props);
  const expanded = paneId === expandedPane;

  return (
    <>
      <aside style={{ fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
        <p>Este borrador incluye {sharedContent[type]}. Publicar o descartar afecta a todas esas secciones.</p>
        <label>
          <input
            type="checkbox"
            checked={expanded}
            onChange={(event) => setExpandedPane(event.target.checked ? paneId : null)}
          />{' '}
          Revisar el documento completo
        </label>
      </aside>
      {props.renderDefault({ ...props, members: expanded ? props.members : selected })}
    </>
  );
}

import SharedDocumentInput from '../lib/SharedDocumentInput';
import project from './project';
import home from './home';
import about from './about';
import contact from './contact';
import equipment from './equipment';
import settings from './settings';
import studies from './studies';
import workstation from './workstation';

export const schemaTypes = [
  project, home, about, contact, equipment,
  { ...settings, components: { input: SharedDocumentInput } },
  studies,
  { ...workstation, components: { input: SharedDocumentInput } },
];

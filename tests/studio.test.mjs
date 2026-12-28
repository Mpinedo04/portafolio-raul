import test from 'node:test';
import assert from 'node:assert/strict';
import { createSchema } from 'sanity';
import { createStructureBuilder } from 'sanity/structure';
import { myStructure } from '../src/sanity/lib/structure.js';
import { editorSections, visibleMembers } from '../src/sanity/lib/editorSections.js';
import { resolve } from '../src/sanity/presentation/resolve.js';
import { homeSummary } from '../src/lib/home.js';
import { equipmentCategories } from '../src/lib/categories.js';

const names = ['project', 'equipment', 'settings', 'home', 'contact', 'workstation', 'studies', 'about'];
const types = await Promise.all(
  names.map(async (name) => (await import(`../src/sanity/schemaTypes/${name}.js`)).default),
);
const schema = createSchema({ name: 'default', types });
const templates = ['project', 'project-propio', 'project-externo', 'project-featured', 'equipment'];
const source = {
  schema,
  i18n: { t: (key) => key },
  document: { resolveNewDocumentOptions: () => [] },
  templates: templates.map((id) => ({ id, title: id, schemaType: id.split('-')[0] })),
};
const root = myStructure(createStructureBuilder({ source })).serialize();
const panes = new Map();

async function visit(parent) {
  for (const item of parent.items) {
    if (item.type === 'divider') continue;
    const node = await parent.child(item.id, { parent });
    const pane = node.serialize ? node.serialize() : node;
    panes.set(item.id, pane);
    if (pane.type === 'list') await visit(pane);
  }
}
await visit(root);

test('Las siete secciones conservan los seis documentos únicos', () => {
  assert.equal(root.items.filter((item) => item.type !== 'divider').length, 7);
  const documents = [...panes.values()].filter((pane) => pane.type === 'document');
  const ids = new Set(documents.map((pane) => pane.options.id));
  assert.deepEqual(ids, new Set(['home', 'about', 'settings', 'studies', 'contact', 'workstation']));
  for (const pane of documents) assert.equal(pane.options.id, pane.options.type);
});

test('Cada vista compartida muestra sus campos originales y ninguno se pierde', () => {
  const expected = {
    'section-settings': [
      'brandName',
      'socialLinks',
      'footerDescription',
      'logoFont',
      'headingFont',
      'subtitleFont',
      'bodyFont',
      'backgroundGradient',
    ],
    'projects-header': ['portfolioTitle', 'portfolioSubtitle', 'portfolioBanner'],
    'projects-propios-header': ['propiosTitle', 'propiosSubtitle', 'propiosBanner'],
    'projects-externos-header': ['externosTitle', 'externosSubtitle', 'externosBanner'],
    'contact-email': ['contactEmail'],
    'equipment-header': ['title', 'subtitle', 'bannerImage'],
    'equipment-workstation': ['components'],
  };
  for (const [type, sections] of Object.entries(editorSections)) {
    const definition = schema.get(type);
    const members = definition.fieldsets
      .filter((fieldSet) => !fieldSet.single)
      .map((fieldSet) => ({ kind: 'fieldSet', fieldSet }));
    const allFields = [];
    for (const id of Object.keys(sections)) {
      assert.equal(panes.get(id).options.id, type);
      const fields = visibleMembers(type, id, members)
        .flatMap((member) => member.fieldSet.fields)
        .filter((field) => field.type.hidden !== true)
        .map((field) => field.name);
      assert.deepEqual(fields.sort(), [...expected[id]].sort(), id);
      allFields.push(...fields);
    }
    assert.deepEqual(
      allFields.sort(),
      definition.fields
        .filter((field) => field.type.hidden !== true)
        .map((field) => field.name)
        .sort(),
    );
    assert.equal(visibleMembers(type, undefined, members), members);
  }
});

test('Los filtros cubren el inventario una vez y los proyectos conservan las plantillas', () => {
  const groups = ['video', 'sonido', 'iluminacion', 'extras'];
  const values = groups.flatMap((group) => panes.get(`equipment-${group}`).options.params.categories);
  assert.deepEqual(values.sort(), equipmentCategories.map((category) => category.value).sort());
  for (const category of ['propio', 'externo']) {
    const pane = panes.get(`projects-${category}s-items`);
    assert.equal(pane.options.params.category, category);
    assert.equal(pane.initialValueTemplates[0].templateId, `project-${category}`);
  }
  assert.deepEqual(panes.get('home-featured').options, panes.get('projects-featured').options);
  assert.equal(panes.get('home-featured').options.defaultOrdering[0].field, 'featuredOrder');
  assert.equal(panes.get('projects-all').options.defaultOrdering[0].field, 'orderRank');
});

test('Un resumen vacío mantiene la biografía y el recorte original', () => {
  const bio = 'a'.repeat(281);
  assert.equal(homeSummary(undefined, bio), 'a'.repeat(280) + '...');
  assert.equal(homeSummary(' \u200B ', 'Texto original'), 'Texto original');
  assert.equal(homeSummary('Resumen propio', bio), 'Resumen propio');
  assert.equal(homeSummary(null, null), '');
});

test('Presentation recibe enlaces directos y resuelve cada proyecto según sus datos', () => {
  const links = resolve.locations;
  for (const name of names.filter((name) => name !== 'project')) assert.ok(links[name].locations.length);
  assert.equal(links.settings.locations.length, 8);
  assert.deepEqual(
    links.about.locations.map((item) => item.href),
    ['/sobre-mi', '/'],
  );
  for (const category of ['propio', 'externo']) {
    const { locations } = links.project.resolve({ category, featured: true });
    assert.deepEqual(
      locations.map((item) => item.href),
      [`/portfolio/${category}s`, '/'],
    );
  }
});

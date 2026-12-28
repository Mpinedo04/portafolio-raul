import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { getSafeRedirectPath, timingSafeEqualString } from '../src/lib/api.js';
import { stripStega } from '../src/lib/normalize.js';
import { equipmentCategory, groupSoftware } from '../src/lib/categories.js';
import { resolveTheme } from '../src/lib/theme.js';
import { getVimeoData, getYouTubeId, youTubePoster } from '../src/lib/video.js';
import settings from '../src/sanity/schemaTypes/settings.js';
import project from '../src/sanity/schemaTypes/project.js';
import contact from '../src/sanity/schemaTypes/contact.js';

test('La vista previa mantiene las categorías y el orden del panel', () => {
  assert.equal(equipmentCategory(' video_\u200Bcamara\u200Cs ').group, 'video');
  assert.equal(equipmentCategory(null).value, 'extras_otros');
  const groups = groupSoftware([
    { category: 'audiovisual' }, { category: 'AUDIO' }, { category: 'vi\uFEFFdeo' }, {},
  ]);
  assert.deepEqual(groups.map(group => [group.value, group.items.length]), [
    ['video', 1], ['audio', 1], ['other', 2],
  ]);
});

test('El tema acepta todas las opciones de Studio y descarta las desconocidas', () => {
  const fonts = settings.fields.filter(field => field.name.endsWith('Font'));
  for (const field of fonts) {
    for (const { value } of field.options.list) {
      const { style } = resolveTheme({ [field.name]: value + '\u200D' });
      const role = field.name.replace('Font', '');
      assert.ok(style[`--font-${role}`].startsWith(`'${value.replaceAll('+', ' ')}'`));
    }
  }
  const backgrounds = settings.fields.find(field => field.name === 'backgroundGradient').options.list;
  const colors = backgrounds.map(({ value }) => resolveTheme({ backgroundGradient: value }).style['--gradient-bg']);
  assert.equal(new Set(colors).size, backgrounds.length);
  assert.deepEqual(resolveTheme({ logoFont: 'Intermedio', backgroundGradient: 'humor' }), resolveTheme({}));
});

test('Google Fonts evita duplicados y excluye Helvetica', () => {
  const { fontUrl } = resolveTheme({ headingFont: 'Helvetica', bodyFont: 'Inter', subtitleFont: 'Inter' });
  const families = new URL(fontUrl).searchParams.getAll('family');
  assert.deepEqual(families.map(family => family.split(':')[0]), ['Poppins', 'Inter']);
});

test('El slug oculto no bloquea la publicación y la disponibilidad se edita en Contacto', () => {
  const slug = project.fields.find(field => field.name === 'slug');
  assert.equal(slug.hidden, true);
  assert.equal(slug.validation, undefined);
  assert.equal(settings.fields.find(field => field.name === 'contactLocation').hidden, true);
  assert.ok(contact.fields.some(field => field.name === 'contactLocation' && !field.hidden));
});

test('YouTube admite enlaces cortos, directos, shorts y listas con parámetros', () => {
  const id = 'aBcd_12-x34';
  for (const prefix of ['youtu.be/', 'youtube.com/live/', 'youtube.com/shorts/', 'youtube.com/watch?t=2&v=']) {
    assert.equal(getYouTubeId(stripStega(` https://${prefix}\u200B${id} `)), id);
  }
  assert.equal(youTubePoster(id), `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  assert.equal(youTubePoster(getYouTubeId('https://vimeo.com/123')), null);
});

test('Vimeo conserva el hash de vídeos privados en ruta y en query', () => {
  const expected = { id: '12345', hash: 'ab43' };
  assert.deepEqual(getVimeoData('https://vimeo.com/12345/ab43'), expected);
  assert.deepEqual(getVimeoData('https://player.vimeo.com/video/12345?h=ab43'), expected);
  assert.equal(getVimeoData('https://instagram.com/reel/12345'), null);
});

test('La vista previa admite destinos internos y conserva las comprobaciones del secreto', () => {
  assert.equal(getSafeRedirectPath(' portfolio/propios '), '/portfolio/propios');
  for (const value of ['https://example.org', '//example.org', '/\\example.org', null]) {
    assert.equal(getSafeRedirectPath(value), '/');
  }
  assert.equal(timingSafeEqualString('prueba', 'prueba'), true);
  assert.equal(timingSafeEqualString('prueba', 'pruebo'), false);
  assert.equal(timingSafeEqualString('a', 'á'), false);
});

test('Cada clase estática de styles existe en su módulo CSS', () => {
  for (const file of readdirSync('src', { recursive: true })) {
    if (!/\.jsx?$/.test(file)) continue;
    const source = readFileSync(join('src', file), 'utf8');
    const modulePath = source.match(/import styles from ['"](.+\.module\.css)['"]/);
    if (!modulePath) continue;
    const css = readFileSync(resolve('src', dirname(file), modulePath[1]), 'utf8');
    const classes = new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(match => match[1]));
    for (const [, name] of source.matchAll(/\bstyles\.(\w+)/g)) {
      assert.ok(classes.has(name), `${file} usa styles.${name} sin definición`);
    }
  }
});

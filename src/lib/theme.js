import { stripStega } from './normalize.js';

const fonts = {
  Poppins: { title: 'Poppins (Llamativa y con cuerpo)', spec: 'Poppins:wght@400;500;600;700;800;900' },
  'Bebas+Neue': { title: 'Bebas Neue (Alta y cinematográfica)', spec: 'Bebas+Neue' },
  Oswald: { title: 'Oswald (Condensada e impactante)', spec: 'Oswald:wght@400;500;600;700' },
  'Playfair+Display': {
    title: 'Playfair Display (Elegante, con serifa)',
    spec: 'Playfair+Display:wght@400;500;600;700;800;900',
  },
  Raleway: { title: 'Raleway (Fina y sofisticada)', spec: 'Raleway:wght@400;500;600;700;800;900' },
  Inter: { title: 'Inter (Limpia y moderna)', spec: 'Inter:wght@400;500;600;700;800;900' },
  Helvetica: { title: 'Helvetica (Clásica y neutra)' },
  Montserrat: { title: 'Montserrat (Moderna y limpia)', spec: 'Montserrat:wght@400;500;600;700;800;900' },
  Lato: { title: 'Lato (Amigable y redondeada)', spec: 'Lato:wght@400;700;900' },
  'Open+Sans': { title: 'Open Sans (Tradicional y neutra)', spec: 'Open+Sans:wght@400;500;600;700;800' },
  Nunito: { title: 'Nunito (Fresca y actual)', spec: 'Nunito:wght@400;500;600;700;800;900' },
};

function options(values) {
  return values.map((value) => ({ value, title: fonts[value].title }));
}

export const fontOptions = {
  logoFont: options(['Poppins', 'Bebas+Neue', 'Oswald', 'Playfair+Display', 'Raleway', 'Inter']),
  headingFont: options(['Poppins', 'Oswald', 'Raleway', 'Inter', 'Helvetica']),
  subtitleFont: options(['Poppins', 'Inter', 'Montserrat', 'Raleway', 'Helvetica']),
  bodyFont: options(['Montserrat', 'Lato', 'Open+Sans', 'Nunito', 'Inter']),
};

const gradients = [
  {
    value: 'gris-premium',
    title: 'Gris Premium',
    css: 'linear-gradient(180deg, #383838 0%, #1a1a1a 45%, #060606 100%)',
  },
  {
    value: 'azul-oscuro',
    title: 'Azul Oscuro',
    css: 'linear-gradient(180deg, #1a1a2e 0%, #0f0f1a 50%, #050505 100%)',
  },
  {
    value: 'negro-puro',
    title: 'Negro Puro',
    css: 'linear-gradient(180deg, #111111 0%, #050505 50%, #000000 100%)',
  },
  { value: 'grafito', title: 'Grafito', css: 'linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 50%, #0a0a0a 100%)' },
  {
    value: 'carbon',
    title: 'Carbón Profundo',
    css: 'linear-gradient(180deg, #1e1e1e 0%, #0a0a09 50%, #030303 100%)',
  },
  {
    value: 'obsidiana',
    title: 'Obsidiana',
    css: 'linear-gradient(180deg, #151515 0%, #050505 50%, #000000 100%)',
  },
  { value: 'humo', title: 'Humo Nocturno', css: 'linear-gradient(180deg, #2c2c2c 0%, #111111 60%, #050505 100%)' },
  {
    value: 'medianoche',
    title: 'Medianoche',
    css: 'linear-gradient(180deg, #121214 0%, #050506 50%, #000000 100%)',
  },
];
export const gradientOptions = gradients.map(({ value, title }) => ({ value, title }));

export function resolveTheme(settings) {
  const style = {};
  const families = new Set();

  for (const [field, choices] of Object.entries(fontOptions)) {
    const requested = stripStega(settings[field]);
    const font = choices.find(({ value }) => value === requested)?.value ?? choices[0].value;
    const fallback = font === 'Playfair+Display' ? 'serif' : 'sans-serif';
    const role = field.replace('Font', '');
    style[`--font-${role}`] = `'${font.replaceAll('+', ' ')}', ${fallback}`;
    if (fonts[font].spec) families.add(`family=${fonts[font].spec}`);
  }

  const gradient = stripStega(settings.backgroundGradient);
  style['--gradient-bg'] = gradients.find(({ value }) => value === gradient)?.css ?? gradients[0].css;
  const fontUrl = `https://fonts.googleapis.com/css2?${[...families].join('&')}&display=swap`;
  return { style, fontUrl };
}

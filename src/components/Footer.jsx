import { stripStega } from '@/lib/normalize';
import { DEFAULT_BRAND, DEFAULT_EMAIL } from '@/lib/site';
import styles from './Footer.module.css';

const DEFAULT_DESCRIPTION =
  'Filmmaker & Editor de Vídeo especializado en proyectos cinematográficos y documentales.';

export default function Footer({ brandName, contactEmail, footerDescription }) {
  const safeBrand = stripStega(brandName) || DEFAULT_BRAND;
  const safeEmail = stripStega(contactEmail) || DEFAULT_EMAIL;
  const safeDescription = footerDescription || DEFAULT_DESCRIPTION;

  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} container`}>
        <div className={styles.left}>
          <h3>{safeBrand.toUpperCase()}</h3>
          <p>{safeDescription}</p>
        </div>
        <div className={styles.center}>
          <h4>CONTACTO</h4>
          <p>
            <a href={`mailto:${safeEmail}`}>{contactEmail || safeEmail}</a>
          </p>
        </div>
        <div className={styles.right}>
          <p>© {new Date().getFullYear()} {safeBrand}. Todos los derechos reservados.</p>
          <p className={styles.credit}>
            Hecho por Miguel ·{' '}
            <a href="mailto:mpinedofaci@gmail.com">mpinedofaci@gmail.com</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

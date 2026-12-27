import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Gallery } from '@cv-ai/ui/gallery';
import '@cv-ai/ui/gallery.css';
import { Brand } from '../../../shared/brand';
import { AppearanceMenu } from '../../../shared/appearance';
import styles from './system.module.css';

export const metadata = { title: 'Sistema visual' };
export default function SystemPage() {
  return (
    <div className="site-scroll">
      <header className="topbar">
        <Brand />
        <nav className="page-actions" aria-label="Ferramentas">
          <Link href="/explorar" className="page-link ui-glass-control" data-tone="glass">
            <ArrowLeft size={17} aria-hidden />
            Vagas
          </Link>

          <AppearanceMenu />
        </nav>
      </header>
      <main className={styles.main}>
        <h1>Sistema visual</h1>
        <p>Explora as medidas, os materiais e as interações que dão forma ao painel.</p>
        <Gallery />
      </main>
    </div>
  );
}

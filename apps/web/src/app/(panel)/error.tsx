'use client';
import { Backdrop } from '../../features/panel/view/Backdrop';
import styles from './error.module.css';

export default function PanelError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <Backdrop />
      <main className={styles.page}>
        <section className={'glass ' + styles.message}>
          <h1>Não foi possível abrir o painel</h1>
          <p role="alert">Verifica a ligação e tenta abrir esta página de novo.</p>
          <div className={styles.actions}>
            <button type="button" className="glass pill primary" onClick={() => retry()}>
              Tentar novamente
            </button>
            <a className="glass pill routeControl" href="/inicio">
              Voltar ao início
            </a>
          </div>
        </section>
      </main>
    </>
  );
}

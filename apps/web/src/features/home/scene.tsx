import type { ReactNode, Ref } from 'react';
import styles from './scene.module.css';

/**
 * Only the inner stage sticks. The section, its fragment target and the
 * first child's natural height remain in normal flow throughout the move.
 */
export function Scene({
  name,
  title,
  children,
  ref,
  frameRef,
}: {
  name: 'partida' | 'pesquisa' | 'percurso' | 'simulador';
  title: string;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
  frameRef?: Ref<HTMLDivElement>;
}) {
  return (
    <section
      ref={ref}
      id={name}
      data-home-scene={name}
      className={styles.scene}
      aria-labelledby={title}
    >
      <div ref={frameRef} className={styles.frame}>
        <div className={styles.track}>
          <div className={styles.hold} data-home-stage="">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

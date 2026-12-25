import type { CSSProperties } from 'react';
import { useId } from 'react';
import styles from './setting.module.css';

// A single 100-division scale behind the card. The same illustrated
// match is also a number and a labelled, accessible meter on the card.
export function Setting({ percent }: { percent: number | null }) {
  const gradient = useId();
  const halo = useId();
  return (
    <div
      className={styles.setting}
      aria-hidden
      data-tone={percent === null ? 'empty' : percent < 60 ? 'low' : percent < 75 ? 'mid' : 'high'}
    >
      <div className={styles.daybreak} />
      <div className={styles.gauge}>
        <div
          className={styles.corona}
          style={{ '--portion': (percent ?? 0) / 100 } as CSSProperties}
        >
          <svg viewBox="0 0 640 640" focusable="false" fill="none">
            <defs>
              <radialGradient id={halo}>
                <stop offset=".58" stopColor="currentColor" stopOpacity="0" />
                <stop offset=".83" stopColor="currentColor" stopOpacity=".12" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={gradient} x1="0%" y1="0%" x2="95%" y2="100%">
                <stop stopColor="currentColor" stopOpacity=".4" />
                <stop offset=".48" stopColor="currentColor" />
                <stop offset=".73" stopColor="white" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".6" />
              </linearGradient>
            </defs>
            <circle cx="320" cy="320" r="320" fill={'url(#' + halo + ')'} />
            <circle cx="320" cy="320" r="290" stroke="currentColor" strokeOpacity=".15" />
            <circle
              cx="320"
              cy="320"
              r="271"
              stroke="currentColor"
              strokeOpacity=".34"
              strokeDasharray=".055 .945"
              strokeWidth="9"
              pathLength="100"
            />
            <circle cx="320" cy="320" r="240" stroke="currentColor" strokeOpacity=".12" />
            <circle
              cx="320"
              cy="320"
              r="283"
              stroke="currentColor"
              className={styles.haze}
              strokeWidth="9"
              pathLength="1"
            />
            <circle
              cx="320"
              cy="320"
              r="283"
              stroke={'url(#' + gradient + ')'}
              className={styles.arc}
              strokeWidth="2"
              pathLength="1"
            />
            <g className={styles.head}>
              <circle cx="320" cy="37" r="9" stroke="currentColor" strokeOpacity=".35" />
              <circle cx="320" cy="37" r="4" fill="white" />
            </g>
          </svg>
        </div>
      </div>
      <svg viewBox="0 0 1440 800" className={styles.light} focusable="false" fill="none">
        <path pathLength="1" d="M-50 600 C428 989 590 487 1077 398 Q 1320 354 1510 13" />
        <path pathLength="1" d="M-50 669 C428 969 609 524 1077 424 Q 1320 372 1510 111" />
      </svg>
    </div>
  );
}

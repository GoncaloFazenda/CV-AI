import type { CSSProperties } from 'react';
import { PaperPlane } from './paper-plane';
import styles from './home.module.css';

const course = 'M0 191 C260 182 344 98 563 133 S1015 253 1240 43';

// The last visible bend of the journey. The wake and the plane share the
// very same SVG path and timeline; the static frame is the final pose.
export function Horizon() {
  return (
    <svg
      className={styles.horizon}
      viewBox="0 0 1440 240"
      fill="none"
      focusable="false"
      aria-hidden
      style={{ '--course': 'path("' + course + '")' } as CSSProperties}
    >
      <defs>
        <linearGradient id="last-light">
          <stop stopColor="#f4fbff" stopOpacity="0" />
          <stop offset=".44" stopColor="#b2daff" stopOpacity=".33" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <g stroke="url(#last-light)">
        <path pathLength="1" d={course} strokeWidth="1.7" />
        <path pathLength="1" d={course} transform="translate(-8 9)" strokeWidth="1.3" />
      </g>
      <g className={styles.dart}>
        <svg x="-55" y="-30" width="110" height="62" overflow="visible">
          <PaperPlane id="horizon" />
        </svg>
      </g>
    </svg>
  );
}

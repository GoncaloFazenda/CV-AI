import { fold } from './flight-path';

const faces = ['outside', 'fold', 'keel', 'inside'] as const;

// Light from the horizon grazes the far edge. In flight, the four paper
// faces share the edges of a single model so there are no gaps in a turn.
export function PaperPlane({ id = 'flight' }: { id?: string }) {
  const shape = fold(0);
  return (
    <svg viewBox="0 0 1680 941" fill="none" focusable="false">
      <defs>
        <linearGradient
          id={id + '-outside'}
          gradientUnits="userSpaceOnUse"
          x1="620"
          y1="192"
          x2="683"
          y2="410"
        >
          <stop stopColor="#f9ead7" />
          <stop offset=".08" stopColor="#c8d3e4" />
          <stop offset=".74" stopColor="#eef3fc" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient
          id={id + '-fold'}
          gradientUnits="userSpaceOnUse"
          x1="670"
          y1="393"
          x2="730"
          y2="574"
        >
          <stop stopColor="#d0e0f6" />
          <stop offset=".38" stopColor="#8599b7" />
          <stop offset="1" stopColor="#344c69" />
        </linearGradient>
        <linearGradient id={id + '-keel'} x1="0" x2=".24" y1="1" y2=".84">
          <stop stopColor="#eef5ff" />
          <stop offset=".3" stopColor="#acbdd6" />
          <stop offset=".58" stopColor="#657c9b" />
          <stop offset="1" stopColor="#314a6a" />
        </linearGradient>
        <linearGradient
          id={id + '-inside'}
          gradientUnits="userSpaceOnUse"
          x1="786"
          x2="960"
          y1="419"
          y2="680"
        >
          <stop stopColor="#adbeda" />
          <stop offset=".32" stopColor="#cedcf2" />
          <stop offset=".95" stopColor="#f0f7ff" />
          <stop offset="1" stopColor="#bccce6" />
        </linearGradient>
      </defs>
      {faces.map((face, i) => (
        <path
          key={face}
          d={shape[i]}
          fill={'url(#' + id + '-' + face + ')'}
          stroke="#edf6ff"
          strokeOpacity=".86"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

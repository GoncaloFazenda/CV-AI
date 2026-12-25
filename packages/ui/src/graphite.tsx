import { useId } from 'react';

// Source for the full-size wallpaper and its motion texture.
export function Graphite({ className = 'ui-graphite' }: { className?: string }) {
  const id = 'w' + useId().replaceAll(':', '');
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="none"
    >
      <defs>
        <radialGradient id={id + '-ebony'} cx=".62" cy=".03" r=".78">
          <stop stopColor="#292929" />
          <stop offset=".46" stopColor="#101010" />
          <stop offset=".91" stopColor="#030303" />
        </radialGradient>
        <linearGradient id={id + '-graphite'} x1=".7" x2=".95" y1=".08" y2=".64">
          <stop stopColor="#060606" />
          <stop offset=".45" stopColor="#131313" />
          <stop offset=".76" stopColor="#393939" />
          <stop offset="1" stopColor="#080808" />
        </linearGradient>
        <linearGradient id={id + '-polish'} x1="0" x2="1" y1=".74" y2=".28">
          <stop stopColor="#090909" />
          <stop offset=".22" stopColor="#5a5a5a" />
          <stop offset=".47" stopColor="#111" />
          <stop offset=".8" stopColor="#434343" />
          <stop offset="1" stopColor="#111" />
        </linearGradient>
        <linearGradient id={id + '-rim'} x1="0" x2="1">
          <stop stopColor="#fff" stopOpacity=".12" />
          <stop offset=".23" stopColor="white" stopOpacity=".84" />
          <stop offset=".5" stopColor="#888" stopOpacity=".2" />
          <stop offset=".84" stopColor="white" stopOpacity=".76" />
          <stop offset="1" stopColor="#fff" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id={id + '-black'} x1=".25" x2=".32" y1=".02" y2=".97">
          <stop stopColor="#333" />
          <stop offset=".42" stopColor="#0b0b0b" />
          <stop offset=".84" stopColor="#030303" />
          <stop offset="1" stopColor="#222" />
        </linearGradient>
        <linearGradient id={id + '-titanium'} x1="0" x2=".9" y1=".7" y2=".2">
          <stop stopColor="#1b1b1b" />
          <stop offset=".31" stopColor="#404040" />
          <stop offset=".58" stopColor="#1e1e1e" />
          <stop offset=".78" stopColor="#0a0a0a" />
          <stop offset="1" stopColor="#1d1d1d" />
        </linearGradient>
        <radialGradient id={id + '-pool'} cx=".69" cy=".65" r=".63">
          <stop stopColor="#444" />
          <stop offset=".56" stopColor="#191919" />
          <stop offset="1" stopColor="#060606" />
        </radialGradient>
        <filter
          id={id + '-ambient'}
          filterUnits="userSpaceOnUse"
          x="-160"
          y="-160"
          width="1920"
          height="1320"
        >
          <feGaussianBlur stdDeviation="42" />
        </filter>
        <filter
          id={id + '-bloom'}
          filterUnits="userSpaceOnUse"
          x="-90"
          y="-90"
          width="1780"
          height="1180"
        >
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter
          id={id + '-light'}
          filterUnits="userSpaceOnUse"
          x="-26"
          y="-26"
          width="1652"
          height="1052"
        >
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <path id={id + '-crest'} d="M398 1108C683 818 666 455 954 273S1388 208 1518 -106" />
        <path id={id + '-dune'} d="M-100 238C252 257 172 962 707 935S1558 475 1710 501" />
        <path id={id + '-fold'} d="M-100 715C234 1145 1108 1203 1359 530Q1474 179 1700 193" />
        <path id={id + '-line'} d="M-90 1057C365 692 898 1030 1255 691S1426 331 1710 323" />
      </defs>
      <rect width="1600" height="1000" fill={'url(#' + id + '-ebony)'} />
      <use
        href={'#' + id + '-crest'}
        fill="none"
        stroke="#707070"
        strokeWidth="85"
        transform="translate(-32 -39)"
        opacity=".55"
        filter={'url(#' + id + '-ambient)'}
      />
      <use
        href={'#' + id + '-crest'}
        fill="none"
        stroke="#bababa"
        strokeWidth="21"
        opacity=".34"
        filter={'url(#' + id + '-bloom)'}
      />
      <path
        d="M398 1108C683 818 666 455 954 273S1388 208 1518 -106H1750V1108Z"
        fill={'url(#' + id + '-graphite)'}
      />
      <g fill="none">
        <use
          href={'#' + id + '-crest'}
          stroke="#eee"
          strokeWidth="4"
          opacity=".52"
          filter={'url(#' + id + '-light)'}
        />
        <use href={'#' + id + '-crest'} stroke={'url(#' + id + '-rim)'} strokeWidth="1.45" />
        <use
          href={'#' + id + '-dune'}
          stroke="#8c8c8c"
          strokeWidth="90"
          opacity=".47"
          filter={'url(#' + id + '-ambient)'}
        />
      </g>
      <path
        d="M-100 238C252 257 172 962 707 935S1558 475 1710 501V1120H-100Z"
        fill={'url(#' + id + '-black)'}
      />
      <g fill="none">
        <use
          href={'#' + id + '-dune'}
          stroke={'url(#' + id + '-polish)'}
          strokeWidth="62"
          opacity=".85"
          filter={'url(#' + id + '-bloom)'}
          transform="translate(-21 21)"
        />
        <use
          href={'#' + id + '-dune'}
          stroke="#ddd"
          strokeWidth="13"
          opacity=".41"
          filter={'url(#' + id + '-bloom)'}
        />
        <use href={'#' + id + '-dune'} stroke={'url(#' + id + '-rim)'} strokeWidth="1.6" />
        <use
          href={'#' + id + '-fold'}
          stroke="#777"
          strokeWidth="124"
          opacity=".41"
          filter={'url(#' + id + '-ambient)'}
          transform="translate(-30 -25)"
        />
      </g>
      <path
        d="M-100 715C234 1145 1108 1203 1359 530Q1474 179 1700 193V1170H-100Z"
        fill={'url(#' + id + '-titanium)'}
      />
      <g fill="none">
        <use
          href={'#' + id + '-fold'}
          stroke="#ccc"
          strokeWidth="20"
          opacity=".25"
          filter={'url(#' + id + '-bloom)'}
        />
        <use href={'#' + id + '-fold'} stroke={'url(#' + id + '-rim)'} strokeWidth="1.5" />
        <use
          href={'#' + id + '-line'}
          stroke="#000"
          strokeWidth="72"
          opacity=".96"
          filter={'url(#' + id + '-bloom)'}
          transform="translate(0 -38)"
        />
      </g>
      <path
        d="M-90 1057C365 692 898 1030 1255 691S1426 331 1710 323V1130H-90Z"
        fill={'url(#' + id + '-pool)'}
      />
      <g fill="none">
        <use
          href={'#' + id + '-line'}
          stroke="#ddd"
          strokeWidth="52"
          opacity=".2"
          filter={'url(#' + id + '-ambient)'}
          transform="translate(0 41)"
        />
        <use
          href={'#' + id + '-line'}
          stroke="#ddd"
          strokeWidth="22"
          opacity=".33"
          filter={'url(#' + id + '-bloom)'}
          transform="translate(0 5)"
        />
        <use
          href={'#' + id + '-line'}
          stroke={'url(#' + id + '-rim)'}
          strokeWidth="5"
          opacity=".63"
          filter={'url(#' + id + '-light)'}
        />
        <use href={'#' + id + '-line'} stroke={'url(#' + id + '-rim)'} strokeWidth="1.3" />
      </g>
    </svg>
  );
}

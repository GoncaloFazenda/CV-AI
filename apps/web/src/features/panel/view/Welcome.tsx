export function Welcome() {
  return (
    <>
      {'    '}
      <aside id="home" className="overview" aria-label="Detalhe da vaga">
        <div className="welcome">
          <svg
            viewBox="0 0 310 222"
            className="folder"
            aria-hidden="true"
            focusable="false"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="rear" x1=".2" y1="0" x2=".7" y2="1">
                <stop stopColor="#ddd" />
                <stop offset=".27" stopColor="#818181" />
                <stop offset=".76" stopColor="#333" />
                <stop offset="1" stopColor="#181818" />
              </linearGradient>
              <linearGradient id="paper" x1="0" x2=".2" y1="0" y2="1">
                <stop stopColor="#fff" />
                <stop offset=".4" stopColor="#ccc" />
                <stop offset="1" stopColor="#7f7f7f" />
              </linearGradient>
              <linearGradient id="front" x1=".09" x2=".87" y1="0" y2=".99">
                <stop stopColor="#999" stopOpacity=".91" />
                <stop offset=".35" stopColor="#4c4c4c" stopOpacity=".92" />
                <stop offset=".74" stopColor="#151515" />
                <stop offset="1" stopColor="#2d2d2d" />
              </linearGradient>
              <linearGradient id="plastic" x1="0" y1="0" x2=".16" y2=".88">
                <stop stopColor="#ffffff" stopOpacity=".78" />
                <stop offset=".23" stopColor="#ccc" stopOpacity=".15" />
                <stop offset=".8" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#999" stopOpacity=".28" />
              </linearGradient>
              <linearGradient id="trim" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="white" />
                <stop offset=".34" stopColor="#666" />
                <stop offset=".55" stopColor="#fff" />
                <stop offset=".78" stopColor="#555" />
                <stop offset="1" stopColor="#fff" />
              </linearGradient>
              <linearGradient id="wing" x1=".05" y1=".72" x2=".65" y2="0">
                <stop stopColor="#999" />
                <stop offset=".48" stopColor="white" />
                <stop offset="1" stopColor="#eee" />
              </linearGradient>
              <filter id="shade" x="-80%" y="-100%" width="260%" height="300%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <filter id="fuzz" x="-40%" y="-70%" width="180%" height="240%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
              <path
                id="pocket"
                d="M56 105Q54.5 87 73 87h172q18 0 15.3 18l-12.5 64q-2.7 16-20.5 16H81q-16 0-17.5-16Z"
              />
            </defs>
            <ellipse
              cx="153"
              cy="199"
              rx="96"
              ry="8"
              fill="#000"
              opacity=".34"
              filter="url(#shade)"
            />
            <g transform="rotate(-7 158 111) translate(0 -5)">
              <path
                d="M46 66q0-18 17-18h43q10 0 15 7l7 8q4 5 11 5h87q18 0 18 18v85q0 17-18 17H74q-17 0-19-17Z"
                fill="#0a0a0a"
                stroke="#484848"
                strokeWidth="2.5"
              />
              <path
                d="M46 63q0-18 17-18h43q10 0 15 7l7 8q4 5 11 5h87q18 0 18 18v85q0 17-18 17H74q-17 0-19-17Z"
                fill="url(#rear)"
                stroke="url(#trim)"
                strokeWidth="1.7"
              />
              <rect
                x="76"
                y="46"
                width="147"
                height="122"
                rx="11"
                fill="#757575"
                stroke="white"
                transform="rotate(-7 76 46)"
              />
              <g transform="rotate(8 160 110)">
                <rect
                  x="91"
                  y="29"
                  width="142"
                  height="135"
                  rx="12"
                  fill="#111"
                  opacity=".38"
                  filter="url(#fuzz)"
                />
                <rect
                  x="90"
                  y="24"
                  width="142"
                  height="133"
                  rx="11"
                  fill="url(#paper)"
                  stroke="#fff"
                  strokeWidth="2.6"
                />
                <rect x="105" y="40" width="34" height="34" rx="9" fill="#9a9a9a" />
                <circle cx="122" cy="52.5" r="6" fill="white" />
                <path d="M111.2 68.5c0-12 21.6-12 21.6 0z" fill="white" />
                <rect x="149" y="43.5" width="48" height="6" rx="3" fill="#777" />
                <path
                  d="M151 58h64m-64 9h52m-96 17h103m-103 10h98"
                  fill="none"
                  stroke="#acacac"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
              <use href="#pocket" transform="translate(-2 4)" fill="#0c0c0c" />
              <use href="#pocket" fill="url(#front)" />
              <use href="#pocket" fill="url(#plastic)" stroke="url(#trim)" strokeWidth="2" />
              <path
                fill="none"
                stroke="#eee"
                strokeWidth="2.5"
                opacity=".72"
                d="m60 106 7 62q1 12 13 13h143q17 0 19-17"
                filter="url(#fuzz)"
              />
              <g transform="translate(126 103) rotate(5 32 32) scale(.96)" fill="url(#wing)">
                <path
                  d="m4 27 52-20q6-2 4 4L42 57q-1.6 4-4.1-.1L26 37 52 15 21.6 33 4 31q-4-1.6 0-4"
                  fill="#000"
                  opacity=".55"
                  transform="translate(0 5)"
                  filter="url(#fuzz)"
                />
                <path
                  d="m4 27 52-20q6-2 4 4L42 57q-1.6 4-4.1-.1L26 37 52 15 21.6 33 4 31q-4-1.6 0-4"
                  stroke="white"
                  strokeWidth="1.1"
                />
                <path d="M22 33v17q0 2 2 0l6.5-6-4.5-7 26-22z" fill="#bcbcbc" />
              </g>
            </g>
          </svg>
          <p id="summaryTitle">Seleciona uma vaga</p>
        </div>
      </aside>
    </>
  );
}

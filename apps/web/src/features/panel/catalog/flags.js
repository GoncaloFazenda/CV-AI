// Pequenos desenhos vetoriais locais para o mesmo resultado no Windows e no telemóvel.
export function flagDesign(key) {
  const rect = (fill, x = 0, y = 0, w = 30, h = 20) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#' + fill + '"/>';
  const path = (fill, d) => '<path fill="#' + fill + '" d="' + d + '"/>';
  const dot = (fill, x, y, r) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#' + fill + '"/>';
  const stripes = (colors, v = false) =>
    colors
      .map((c, k) =>
        v
          ? rect(c, (30 * k) / colors.length, 0, 30 / colors.length + 0.1)
          : rect(c, 0, (20 * k) / colors.length, 30, 20 / colors.length + 0.1),
      )
      .join('');
  const white = 'fff',
    red = 'd20d30',
    blue = '063678',
    gold = 'ffcc19',
    green = '00834a';
  if (key === 'eu') {
    // As estrelas ficam todas na vertical, mesmo nas laterais do círculo.
    const star = 'M0-1.42 .33-.45 1.35-.44 .53.18 .83 1.15 0 .56-.83 1.15-.53.18-1.35-.44-.33-.45Z';
    return (
      rect('003399') +
      '<g fill="#ffcc00" stroke="#ffcc00" stroke-width=".2">' +
      Array.from({ length: 12 }, (_, k) => {
        const t = (k * Math.PI) / 6,
          x = 15 + 6.65 * Math.sin(t),
          y = 10 - 6.65 * Math.cos(t);
        return (
          '<path transform="translate(' +
          x.toFixed(2) +
          ' ' +
          y.toFixed(2) +
          ')" d="' +
          star +
          '"/>'
        );
      }).join('') +
      '</g>'
    );
  }
  const nordic = {
    dk: ['c8102e', white],
    fi: [white, '003580'],
    is: ['02529c', white, 'dc1e35'],
    no: ['ba0c2f', white, '00205b'],
    se: ['006aa7', 'fecc00'],
  };
  const cross = (c, w) => rect(c, 10 - w / 2, 0, w) + rect(c, 0, 10 - w / 2, 30, w);
  if (nordic[key]) {
    const [bg, outer, inner] = nordic[key];
    return rect(bg) + cross(outer, inner ? 5 : 3.7) + (inner ? cross(inner, 2.4) : '');
  }
  const vertical = {
    fr: [blue, white, red],
    it: ['009246', white, 'ce2b37'],
    be: ['101010', 'fdda24', 'ef3340'],
    ie: ['169b62', white, 'ff883e'],
    ro: ['002b7f', 'fcd116', 'ce1126'],
    ng: [green, white, green],
    pe: [red, white, red],
  };
  const horizontal = {
    bg: [white, '00966e', 'd62612'],
    de: ['101010', red, gold],
    at: [red, white, red],
    ee: ['0072ce', '111', white],
    lt: ['fdb913', '006a44', 'c1272d'],
    lu: [red, white, '00a3e0'],
    nl: ['ae1c28', white, '21468b'],
    ua: ['0057b7', 'ffdd00'],
    pl: [white, red],
    id: [red, white],
  };
  if (vertical[key]) return stripes(vertical[key], true);
  if (horizontal[key]) return stripes(horizontal[key]);
  const uk = () =>
    rect('022169') +
    path(white, 'M0 0h3L30 17v3h-3L0 3zm30 0h-3L0 17v3h3L30 3z') +
    path('cf142b', 'M0 0l30 19v1L0 1zM30 0L0 19v1L30 1z') +
    rect(white, 12, 0, 6) +
    rect(white, 0, 7, 30, 6) +
    rect('cf142b', 13.2, 0, 3.6) +
    rect('cf142b', 0, 8.2, 30, 3.6);
  switch (key) {
    case 'gr':
      return (
        stripes(Array.from({ length: 9 }, (_, i) => (i % 2 ? white : '0d5eaf'))) +
        rect('0d5eaf', 0, 0, 100 / 9, 100 / 9) +
        rect(white, 40 / 9, 0, 20 / 9, 100 / 9) +
        rect(white, 0, 40 / 9, 100 / 9, 20 / 9)
      );
    case 'pt':
      return (
        rect('f20b1d') +
        rect('007642', 0, 0, 12) +
        dot('ffcf19', 12, 10, 5.35) +
        dot('b5840f', 12, 10, 4.35) +
        path('f6d541', 'M6.5 9.5h11v1h-11zM8 6.5l8 6.1-.6.7L7.5 7z') +
        path('c21423', 'M8.2 6.1h7.6v4a4 4 0 0 1-7.6 0z') +
        path(white, 'M9.6 7.3h4.8v3a2.4 2.4 0 0 1-4.8 0z') +
        [
          [12, 8.3],
          [10.6, 9.8],
          [12, 9.8],
          [13.4, 9.8],
          [12, 11.3],
        ]
          .map(([x, y]) => dot(blue, x, y, 0.57))
          .join('')
      );
    case 'us':
      return (
        stripes(Array.from({ length: 13 }, (_, k) => (k % 2 ? white : 'b31942'))) +
        rect('23366a', 0, 0, 13, 10.75) +
        Array.from({ length: 30 }, (_, k) =>
          dot(white, 1.1 + (k % 6) * 2.1, 1.05 + Math.floor(k / 6) * 2.1, 0.48),
        ).join('')
      );
    case 'ca':
      return (
        rect('e20a22') +
        rect(white, 7, 0, 16) +
        path(
          'e20a22',
          'M15 2l1.4 3.2 1.7-.7-.5 4 2-1.6.5 1.4 1.9-.3-1 2.6.6.7-4.4 3.1.3 1-2-.3v3h-1v-3l-2 .3.3-1-4.4-3.1.6-.7L8 8l1.9.3.5-1.4 2 1.6-.5-4 1.7.7z',
        )
      );
    case 'br':
      return (
        rect('009c3b') +
        path('ffdf00', 'M2 10l13-8 13 8-13 8z') +
        dot('002776', 15, 10, 4.7) +
        path(white, 'M10.5 8.6q5-1 9 2.2l-.3 1q-4-3.3-9-2.2z')
      );
    case 'gb':
      return uk();
    case 'ch':
      return rect(red) + rect(white, 13, 3, 4, 14) + rect(white, 8, 8, 14, 4);
    case 'jp':
      return rect(white) + dot('bc002d', 15, 10, 6);
    case 'ar':
      return stripes(['74acdf', white, '74acdf']) + dot(gold, 15, 10, 2.2);
    case 'lv':
      return rect('9e3039') + rect(white, 0, 8, 30, 4);
    case 'co':
      return rect(gold) + rect(blue, 0, 10, 30, 5) + rect(red, 0, 15, 30, 5);
    case 'cl':
      return (
        stripes([white, red]) +
        rect(blue, 0, 0, 10, 10) +
        path(white, 'M5 1.5l1 2 2.5.2-2 1.8.6 2.4L5 6.6 2.9 8l.6-2.5-2-1.8L4 3.5z')
      );
    case 'es':
      return (
        rect('aa151b') +
        rect('f1bf00', 0, 5, 30, 10) +
        rect(red, 7.5, 7.5, 4, 5) +
        rect(white, 8, 9, 3, 1.5) +
        dot('ae7822', 9.5, 6.6, 1.1)
      );
    case 'in':
      return (
        stripes(['ff9933', white, '138808']) +
        dot(blue, 15, 10, 2.8) +
        dot(white, 15, 10, 2) +
        dot(blue, 15, 10, 1)
      );
    case 'mx':
      return (
        stripes(['006847', white, 'ce1126'], true) +
        dot('ac8d42', 15, 10, 2.8) +
        dot('75481c', 15, 9.7, 1.6)
      );
    case 'sa':
      return (
        rect('006c35') +
        '<text x="15" y="10" direction="rtl" text-anchor="middle" fill="#fff" font-family="Tahoma,Arial,sans-serif" font-size="5" textLength="22" lengthAdjust="spacingAndGlyphs">لا إله إلا الله محمد رسول الله</text>' +
        path(white, 'M4.6 12.6H22v-.8h.8v.8h2.5l.3 1.6h-1l-.2-.7h-1.6v.8H22v-.8H7Z')
      );
    case 'ae':
      return stripes(['00732f', white, '000']) + rect('f00', 0, 0, 7.5, 20);
    case 'sg':
      return (
        stripes(['ef3340', white]) +
        dot(white, 6, 5, 4) +
        dot('ef3340', 7.4, 5, 3.75) +
        dot(white, 9, 4, 1) +
        dot(white, 9, 6, 0.8)
      );
    case 'au':
    case 'nz':
      return (
        rect('022169') +
        '<g transform="scale(.5)">' +
        uk() +
        '</g>' +
        [
          [17, 11],
          [23, 4],
          [26, 9],
          [22, 16],
          ...(key === 'au'
            ? [
                [8, 15],
                [23, 11],
              ]
            : []),
        ]
          .map(([x, y]) => dot(white, x, y, 1.3) + (key === 'nz' ? dot(red, x, y, 0.85) : ''))
          .join('')
      );
  }
}

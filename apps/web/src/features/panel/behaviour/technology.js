export function bindTechnology(panelState) {
  const { icon } = panelState.dom;

  // A correspondência afeta apenas a apresentação, nunca os requisitos da vaga.
  // Só equivalências explícitas. Uma correspondência não altera a estimativa.
  const techEvidence = [
    [
      'experiência profissional',
      ['react', 'react.js', 'reactjs', 'typescript', 'svelte', 'sveltekit', 'react native'],
    ],
    [
      'utilização em contexto profissional · nível de autonomia por confirmar',
      ['node.js', 'nodejs'],
    ],
    ['experiência em projeto', ['next.js', 'nextjs']],
    ['utilização numa aplicação de teste', ['nestjs', 'nest.js', 'typeorm', 'mysql', 'orm']],
    [
      'conhecimento confirmado por ti',
      ['tailwind css', 'tailwind', 'tailwindcss', 'git', 'css', 'css3'],
    ],
    ['competência indicada no CV · nível por confirmar', ['javascript', 'jest', 'sql', 'figma']],
  ];
  const techExperience = new Map(
    techEvidence.flatMap(([, aliases], index) => aliases.map((alias) => [alias, index])),
  );
  const techRank = (t) =>
    techExperience.get(t.trim().toLowerCase().replace(/\s+/g, ' ')) ?? techEvidence.length;
  function orderedTech(j) {
    return [...j.tech].sort((a, b) => techRank(a) - techRank(b));
  }
  function techNote(t, j) {
    const optional = j.valuedTech?.includes(t);
    return [techEvidence[techRank(t)]?.[0], optional ? 'valorizado no anúncio' : '']
      .filter(Boolean)
      .join(' · ');
  }
  const techText = (t) =>
    t
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const techChip = (t) => '<span class="chip">' + techText(t) + '</span>';
  function detailTech(t, j) {
    const text = techText(t),
      note = techNote(t, j),
      matched = techRank(t) < techEvidence.length;
    const attrs = note ? ' aria-label="' + text + ', ' + note + '" data-tip="' + note + '"' : '';
    return (
      '<li class="techTag' +
      (matched ? ' techMatch' : '') +
      '"' +
      attrs +
      '>' +
      (matched ? icon('check') : '') +
      text +
      '</li>'
    );
  }
  function techSection(j) {
    const ordered = orderedTech(j);
    if (!ordered.length) return '';
    return (
      '<section class="techSection" id="techHeading" tabindex="-1" aria-label="Tecnologias do anúncio">' +
      '<ul class="techLabels">' +
      ordered.map((t) => detailTech(t, j)).join('') +
      '</ul></section>'
    );
  }
  return { techText, orderedTech, techChip, techRank, techEvidence, techSection };
}

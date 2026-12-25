import { countries, usStates, regionNames } from './markets';
import { flagDesign } from './flags';
export function bindOrigins(panelState) {
  const { icon } = panelState.dom;
  const originNames = new Map([
    ['all', 'Todas as origens'],
    ...Object.entries(regionNames),
    ['unknown', 'Origem por confirmar'],
  ]);
  for (const [country, [name]] of Object.entries(countries)) originNames.set(country, name);
  for (const [state, name] of Object.entries(usStates)) originNames.set('us-' + state, name);
  function originData(j) {
    const s = j.source;
    const country = s.countryCode || (s.country === 'Portugal' ? 'pt' : null);
    const area = country
      ? countries[country][1]
      : s.region === 'Europa'
        ? 'eu'
        : s.region === 'América'
          ? 'america'
          : s.region === 'Internacionais' || j.globalScope
            ? 'foreign'
            : 'unknown';
    const state = country === 'us' && s.usState ? 'us-' + s.usState : null;
    return { country, area, state };
  }
  function fromOrigin(j, value = panelState.session.originFilters[panelState.session.page]) {
    const { country, area, state } = originData(j);
    return value === 'all' || value === country || value === area || value === state;
  }
  function originIcon(code) {
    const key = code.startsWith('us-') ? 'us' : code;
    if (countries[key] || key === 'eu') {
      const style = key === 'eu' ? 'regionFlag' : 'countryFlag';
      return (
        '<svg aria-hidden="true" focusable="false" class="' +
        style +
        '" data-flag="' +
        key +
        '" viewBox="0 0 30 20">' +
        flagDesign(key) +
        '</svg>'
      );
    }
    const region = (drawing) =>
      '<svg aria-hidden="true" focusable="false" class="icon" data-region-icon="' +
      key +
      '" viewBox="0 0 24 24">' +
      drawing +
      '</svg>';
    if (key === 'all')
      return region(
        '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
      );
    if (key === 'america')
      return region(
        '<path stroke-width=".6" fill="currentColor" d="M1.6 3.6 4.4 2.1 8 3.2 11 2.3 13.7 3.2 12 4.8 13.4 6 15.2 5 17 6.5 14.4 7.4 12.2 9.8 12.5 11 11.1 10 9.3 10.4 10 11.7 12.7 13.2 14 12.1 16.7 12.8 18.4 14.3 21.2 15.1 20.4 17.6 18.6 18.6 16 21.3 16.5 22.7 14.9 22 14.4 18.4 12.4 16.1 12.8 14.2 9 12.4 6.4 10.3 5.3 7.6 5.5 5.6 4 4.9 1.4 6 2.3 4.6ZM15 2.1 20.2 1.3 21.4 2.4 17.4 5.1Z"/>',
      );
    if (key === 'foreign')
      return region(
        '<circle cx="12" cy="12" r="9.5"/><path stroke="none" fill="currentColor" d="M4.6 10.2 7.7 9 10 9.6 11.2 11 14.1 11.6 15 13.5 12.8 15.8 12.1 18.6 10 20 9 16 8.5 14.3 5.2 14.1 3.7 12ZM6 7.8 9.2 5.7 9.8 3 14 2.4 18.8 5 21.3 9.9 18 10.9 17 13 14.4 9.9 11 8.9 9.3 7.3 8.3 8.3Z"/>',
      );
    return icon('globe');
  }
  function placeName(j) {
    const { country, state, area } = originData(j);
    const key = country || (j.source.origin ? area : 'unknown');
    return originIcon(key) + originNames.get(key) + (state ? ' · ' + originNames.get(state) : '');
  }
  function originOptions(pool) {
    const totals = new Map([['all', pool.length]]);
    for (const j of pool) {
      const { country, area, state } = originData(j);
      for (const key of [area, country, state])
        if (key) totals.set(key, (totals.get(key) || 0) + 1);
    }
    const items = [];
    const append = (key, section) => {
      if (totals.has(key)) items.push({ key, section, total: totals.get(key) });
    };
    for (const key of ['all', 'eu', 'america', 'foreign', 'unknown']) append(key, 'groups');
    for (const key of Object.keys(countries)) append(key, countries[key][1]);
    for (const code of Object.keys(usStates).sort((a, b) =>
      usStates[a].localeCompare(usStates[b], 'pt'),
    ))
      append('us-' + code, 'states');
    return items;
  }

  return { fromOrigin, placeName, originData, originNames, originIcon, originOptions };
}

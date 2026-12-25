import { vacancyLabels } from '../research-codes';
import { countries, regionNames } from '../catalog/markets';
import { dataKey } from '../catalog/protocol';
import { readEdition, additionalOffers } from '../catalog/editions';
import initial from '../data/candidates.json';
import checks from '../data/observations.json';
import reviewed from '../data/reviewedBatch.json';

export function getCatalog(frame) {
  return (frame.catalog ??= bindCatalog(frame));
}

function bindCatalog(panelState) {
  const candidates = structuredClone(initial);
  const observations = structuredClone(checks);
  let imported;
  try {
    imported = readEdition(panelState.storage.getItem(dataKey));
  } catch {
    // Invalid local editions stay untouched and are blocked in Dados locais.
    imported = readEdition(null);
  }
  for (const j of imported.jobs) {
    const countryCode = j.origin === 'pt' ? 'pt' : j.country || null;
    const name = countryCode ? countries[countryCode][0] : null;
    const region = regionNames[j.origin === 'pt' ? 'eu' : j.origin] || null;
    const site = new URL(j.url).hostname;
    observations[j.id] = {
      publisher: site,
      channel: null,
      englishAccepted: j.language === 'en',
      language: { pt: 'Português.', en: 'Inglês.', unknown: 'Por confirmar.' }[j.language],
      vacancy: 'unknown',
      read: ['unknown', 'Anúncio importado. Confirma a disponibilidade na fonte.'],
      form: ['unknown', 'Confirma as instruções de candidatura no anúncio original.'],
    };
    candidates.push({
      id: j.id,
      title: j.title,
      company: j.company,
      source: {
        name: site,
        url: j.url,
        origin: name || region,
        region,
        country: name,
        date: j.date,
        countryCode,
        usState: j.usState || null,
      },
      hybrid: j.mode === 'hybrid',
      location: j.location,
      summary: j.location,
      international: j.origin !== 'pt',
      pay: 'Não indicado',
      tech: j.tech,
      requirements: j.requirements,
      valued: j.valued,
      next: 'Verifica as condições na fonte.',
    });
  }

  candidates.push(...additionalOffers(imported));
  /* Dados de pesquisa revistos manualmente. Os códigos distinguem a leitura
   do anúncio, o estado da vaga e o acesso ao formulário, sem consultas no arranque. */
  // Para cada referência de função conserva-se uma única publicação, preferindo
  // a ligação original à de um eventual agregador. Não combinar cargos só pelo nome.
  function catalogue(rows) {
    const unique = new Map(),
      urls = new Set();
    for (const j of rows.slice().sort((a, b) => Number(!!a.aggregate) - Number(!!b.aggregate))) {
      const url = new URL(j.source.url);
      url.hash = '';
      for (const k of [...url.searchParams.keys()])
        if (/^utm_|^gh_src$/.test(k)) url.searchParams.delete(k);
      const key = url.href.replace(/\/$/, '');
      if (unique.has(j.id) || urls.has(key)) continue;
      const evidence = observations[j.id];
      if (!evidence || evidence.vacancy === 'closed') continue;
      if (j.grossMonthlyEUR != null && j.grossMonthlyEUR < 1200) continue;
      if (
        evidence.requiredLanguages?.some(
          (lang) => lang !== 'en' && !(lang === 'pt' && j.source.country === 'Portugal'),
        )
      )
        continue;
      // Os casos espanhóis em validação ficam exclusivamente em «A avaliar».
      if (
        j.source.country === 'Espanha' &&
        evidence.englishAccepted !== true &&
        !(j.verify && j.discovery)
      )
        continue;
      if (j.international && !j.hybrid && j.startWindowPT) {
        const [first, last] = j.startWindowPT;
        if (last < 360 || first > 720) continue;
      }
      Object.assign(j.source, evidence);
      j.source.status = vacancyLabels[evidence.vacancy];
      unique.set(j.id, j);
      urls.add(key);
    }
    return [...unique.values()];
  }

  const jobs = catalogue(candidates);
  // The search log needs the verified date and note, even when opened
  // before the workspace. Keep rows absent from the board in the log.
  const checked = new Map(jobs.map((job) => [job.id, job]));
  const reviewedBatch = reviewed.map((job) => checked.get(job.id) ?? job);
  return { jobs, reviewedBatch, imported, candidates, observations };
}

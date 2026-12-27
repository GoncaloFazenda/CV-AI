import { readDemoSearch, searchFragment } from '../demo-search';
import { visitWorkspace } from './workspace';

export function visitJobs(panelState, publish) {
  const release = visitWorkspace(panelState, 'inbox');
  const { session, dom, technology, facts, catalog, rail, navigation, match } = panelState;
  const jobs = session.originalOrder.map((i) => {
    const job = catalog.jobs[i];
    return {
      id: job.id,
      i,
      title: job.title,
      company: job.company,
      publisher: facts.publisher(job),
      signal: job.signal,
      score: match.estimate(i)?.score,
      tags: technology.orderedTech(job),
      facts: facts.cardFacts(job),
    };
  });
  publish({
    root: dom.list,
    jobs,
    committed() {
      rail.connectCards();
      const linked = readEntrance(panelState);
      navigation.restoreInbox();
      if (session.active >= 0)
        session.returnFocus = session.card(session.active)?.querySelector('.pick');
      if (linked) openLinkedJob(panelState, linked);
      panelState.ready();
      return rail.releaseCards;
    },
  });
  return release;
}

function readEntrance(frame) {
  const { base, search, session, facets } = frame;
  const { hash, pathname, search: query } = location;
  const first = !frame.enteredInbox;
  frame.enteredInbox = true;

  // A full document traversal can rebuild this layout. Restore the original
  // filters once, but never replay the action that marks an offer as read.
  const back =
    first && !hash && performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const restored = back && history.state?.cvAiSearch;
  const preset =
    base === '/explorar' && readDemoSearch(typeof restored === 'string' ? restored : hash);
  if (preset) {
    session.filter = session.boardFilters.inbox = 'all';
    session.salaryOnly = preset.salary;
    facets.regime = preset.mode;
    search.phrase.inbox = preset.terms.join(' ');
    search.syncQuery();
  }

  if (!hash || (!preset && !hash.startsWith('#vaga='))) return;
  const params = new URLSearchParams(hash.slice(1));
  const cvAiSearch = preset ? searchFragment(preset) : null;
  history.replaceState({ ...history.state, cvAiSearch }, '', pathname + query);
  return params.get('vaga');
}

function openLinkedJob({ catalog, session, rail, detail }, id) {
  const i = catalog.jobs.findIndex((job) => job.id === id && !job.discovery);
  if (i < 0 || !session.matches(session.records[i], 'all', i)) return;
  const card = session.card(i);
  if (!card?.querySelector('.pick')) return;
  if (!session.matches(session.records[i], session.filter, i)) rail.setFilter('all');
  card.scrollIntoView({ block: 'nearest' });
  detail.openDetail(i, card);
}

import { bindOrigins } from '../catalog/origins';
import { getCatalog } from './catalog';
import { bindForms } from './forms';
import { bindMatch } from './match';
import { bindTechnology } from './technology';
import { bindFacets } from './facets';
import { bindDecisions } from './decisions';
import { bindSession } from './session';
import { bindFacts } from './facts';
import { bindRail } from './rail';
import { bindDetail } from './detail';
import { bindFilters } from './filters';
import { bindSwipe } from './swipe';
import { bindSearch } from './search';
import { bindHeader } from './header';
import { bindDrafts } from './drafts';
import { bindInboxSegments } from './segments';
import { bindProfileOffer } from './profile-offer';
import { bindNavigation } from './navigation';
import { bindGestures } from './gestures';

function mountWorkspace(panelState) {
  getCatalog(panelState);
  panelState.origins = bindOrigins(panelState);
  panelState.forms = bindForms(panelState);
  panelState.match = bindMatch(panelState);
  panelState.technology = bindTechnology(panelState);
  panelState.facets = bindFacets(panelState);
  panelState.decisions = bindDecisions(panelState);
  panelState.session = bindSession(panelState);
  panelState.facts = bindFacts(panelState);
  panelState.rail = bindRail(panelState);
  panelState.detail = bindDetail(panelState);
  panelState.filters = bindFilters(panelState);
  panelState.swipe = bindSwipe(panelState);
  panelState.search = bindSearch(panelState);
  panelState.header = bindHeader(panelState);
  panelState.drafts = bindDrafts(panelState);

  bindInboxSegments(panelState);
  panelState.navigation = bindNavigation(panelState);
  panelState.profile = bindProfileOffer(panelState);
  bindGestures(panelState);
}

export function visitWorkspace(panelState, page, view) {
  const first = !panelState.navigation;
  if (first) mountWorkspace(panelState);
  panelState.leaveSettings(page);
  panelState.navigation.open(page, first, view);
  if (page !== 'inbox') panelState.ready();
  return () => panelState.navigation.release(page);
}

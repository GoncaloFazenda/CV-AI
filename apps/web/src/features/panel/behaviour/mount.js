import { createReader } from '../insights/reader';
import { bindDom } from './dom';
import { bindSegments } from './segments';
import { bindAppearance } from './appearance';
import { bindPanelMenu } from './panel-menu';
import { bindResume } from './resume';
import { bindTips } from './tips';
import { bindOverlays } from './overlays';
import { createLifetime } from '../lifetime';
import { savedKey, readRatings, ratingsKey } from '../keys';
import { settingsPages } from '../routes';

// Only the controls present on every route belong here. The catalogue,
// CV file contents, feeds and preferences are never dependencies of the frame.
export function mountFrame(storage, base, navigate) {
  const lifetime = createLifetime();
  const frame = { storage, base, navigate, lifetime, dispose: lifetime.dispose };
  frame.reports = createReader();
  frame.dom = bindDom(frame);
  frame.overlays = bindOverlays(frame);
  frame.segments = bindSegments(frame);
  frame.menu = bindPanelMenu(frame);
  frame.resume = bindResume(frame);
  bindAppearance(frame);
  bindTips(frame);
  const { $, announce, focusOn, motion } = frame.dom;
  const root = $('#app');
  const gear = $('#settingsButton');
  const back = $('#leaveSources');
  const workspace = $('.workspace');
  const reset = $('#resetBox');
  lifetime.listen(document, 'keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.key !== 'Escape' ||
      !frame.preference ||
      $('dialog[open]') ||
      $('#appearance:popover-open')
    )
      return;
    event.preventDefault();
    if (frame.menu.pagesButton.getAttribute('aria-expanded') === 'true') frame.menu.closePages();
    else back.click();
  });

  frame.confirmReset = () => frame.overlays.modalIn(reset);
  frame.ratings = () => frame.match?.feedback ?? readRatings(frame.dom.readSaved(ratingsKey));
  reset.onclose = () => focusOn($('#reset') ?? gear);
  $('#resetYes').onclick = () => {
    if (frame.filters) frame.filters.resetWorkspace();
    else {
      try {
        storage.setItem(savedKey, '{}');
      } catch {
        frame.overlays.modalOut(reset);
        announce('Não foi possível repor os dados neste navegador.');
        return;
      }
    }
    frame.overlays.modalOut(reset);
    navigate('inbox');
    announce('Dados locais repostos.');
  };

  frame.ready = () => {
    root.dataset.ready = 'true';
  };
  frame.openSettings = (tab) => {
    const first = !frame.preference;
    if (first) {
      frame.decisions?.resetDecisionFeedback();
      frame.rail?.hideTech(true);
      frame.search?.hideSearch(false);
      frame.filters?.hideMenu(false);
      frame.menu.closePages(false);
      if (root.dataset.ready) focusOn(back);
    }
    if (frame.preference !== tab && root.dataset.ready) {
      motion(
        first ? $('#sourcesPanel') : $('#' + tab),
        [
          { opacity: 0.42, transform: 'translateY(' + (first ? 7 : 5) + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        first ? 235 : 210,
      );
      announce(settingsPages[tab].title + ' · Definições');
    }
    frame.preference = tab;
    frame.ready();
  };

  frame.leaveSettings = (page) => {
    if (!frame.preference) return false;
    frame.preference = null;
    frame.profileDraft = null;
    if (reset.open) reset.close();
    frame.profile?.refreshOffer();
    if (page === frame.session?.page) {
      if (frame.menu.pagesButton.getAttribute('aria-expanded') !== 'true') focusOn(gear);
      motion(
        workspace,
        [
          { opacity: 0.6, transform: 'translateY(-4px)' },
          { opacity: 1, transform: 'none' },
        ],
        200,
      );
    }
    return true;
  };
  return frame;
}

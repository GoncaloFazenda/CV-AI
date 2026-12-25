import { Insights } from '../insights/slot';

export function JobSheet() {
  return (
    <>
      {'    '}
      <div id="detailShade" aria-hidden="true" hidden />
      <section className="sheet" id="detail" aria-labelledby="detailTitle" hidden>
        <div className="scrollBody scroller" id="detailBody" tabIndex={-1}>
          <div className="headspace" />
          <div id="introAnchor">
            <div id="jobHero">
              <div id="jobHead">
                <h2 id="detailTitle" className="jobTitle" tabIndex={-1} />
                <div id="listingOpen" hidden />
                <div id="headerFit" hidden />
                <dl id="jobTerms" hidden />
              </div>
              <div id="jobBrief" hidden />
              <div id="quickInfo" inert />
            </div>
          </div>
          <div id="introSpace" aria-hidden="true" />
          <div id="content" />
          <div id="expandedInfo" hidden />
          <div id="insights" hidden>
            <Insights />
          </div>
        </div>
        <div className="bar" id="detailBar">
          <button id="back" aria-label="Voltar" className="glass pill" data-action="back">
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-back" />
            </svg>
            Voltar
          </button>
          <div id="identity" />
          <div id="views" role="group" aria-label="Ficha da candidatura" hidden />
          <span className="detailState" hidden />
          <div id="readingContext" aria-hidden="true" inert>
            <div className="contextJob">
              <strong />
              <span />
            </div>
            <div className="contextTerm">
              <strong />
              <span />
            </div>
          </div>
          <div className="tools">
            <button
              className="glass round"
              id="enlarge"
              data-action="expand"
              aria-controls="expandedInfo"
              aria-label="Ampliar vaga"
            >
              <svg className="icon" aria-hidden="true" focusable="false">
                <use href="#i-full" />
              </svg>
            </button>
            <button
              className="glass round"
              id="close"
              aria-keyshortcuts="Escape"
              data-action="back"
              aria-label="Fechar detalhe"
              data-tip="Fechar detalhe (Esc)"
            >
              <svg className="icon" aria-hidden="true" focusable="false">
                <use href="#i-close" />
              </svg>
            </button>
          </div>
        </div>
        <div id="decisionDock">
          <div id="ratingArea" hidden />
          <div id="actions" className="actions" />
        </div>
      </section>
    </>
  );
}

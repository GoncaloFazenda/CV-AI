import { PageMenu, PanelLinks } from './PanelLinks';
import { PanelHeading, SearchSlot } from './PanelFilters';

export function Toolbar() {
  return (
    <>
      <div className="top" id="top">
        <header>
          <div className="identity">
            <div className="pagePicker">
              <a
                className="mark appicon"
                href="/inicio"
                aria-label="CV-AI, início"
                data-tip="Página inicial"
              >
                <svg aria-hidden="true">
                  <use href="#logo-app" />
                </svg>
              </a>
              <button
                id="pagesButton"
                aria-label="CV-AI · Menu de navegação"
                aria-haspopup="menu"
                aria-expanded="false"
                aria-controls="routes"
              >
                <span className="name">CV-AI</span>
                <svg className="icon" aria-hidden="true" focusable="false">
                  <use href="#i-down" />
                </svg>
              </button>
              <PageMenu />
            </div>
            <span className="environment">Local</span>
            <SearchSlot>
              <div className="queryShell">
                <button
                  id="openQuery"
                  type="button"
                  aria-controls="offerQuery"
                  aria-expanded="false"
                  aria-label="Pesquisar vagas"
                  aria-keyshortcuts="/"
                  data-tip="Pesquisar vagas (/)"
                >
                  <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
                    <circle cx="10.3" cy="10.3" r="7.1" />
                    <path d="M15.5 15.5 21 21" />
                  </svg>
                </button>
                <input
                  id="offerQuery"
                  type="search"
                  role="combobox"
                  placeholder="Pesquisar"
                  aria-label="Pesquisar por cargo, empresa ou tecnologia"
                  aria-keyshortcuts="/"
                  maxLength={120}
                  spellCheck="false"
                  autoComplete="off"
                  autoCapitalize="off"
                  enterKeyHint="search"
                  aria-controls="queryResults"
                  aria-autocomplete="list"
                  aria-expanded="false"
                />
                <button
                  id="clearQuery"
                  className="round"
                  type="button"
                  aria-label="Limpar pesquisa"
                >
                  <svg className="icon" aria-hidden="true" focusable="false">
                    <use href="#i-close" />
                  </svg>
                </button>
              </div>
              <div id="queryPreview" hidden>
                <p id="queryTotal" />
                <div id="queryResults" role="listbox" aria-label="Sugestões de vagas" />
              </div>
            </SearchSlot>
          </div>
          <div className="tools">
            <button
              className="glass pill"
              id="showCv"
              data-tip="Mostrar CV"
              aria-label="Mostrar CV"
            >
              <svg className="icon" aria-hidden="true" focusable="false">
                <use href="#i-cv" />
              </svg>
              <span>Mostrar CV</span>
            </button>
            <PanelLinks />
          </div>
        </header>
        <PanelHeading />
      </div>
    </>
  );
}

export function Resume() {
  return (
    <>
      <dialog id="viewer" aria-labelledby="cvTitle">
        <section id="viewerInner">
          <div className="viewerTop">
            <h2 id="cvTitle">Currículo</h2>
            <div className="modes" role="group" aria-label="Vistas do currículo" />
            <div className="tools">
              <button className="glass pill" id="full" aria-pressed="false">
                <svg className="icon" aria-hidden="true" focusable="false">
                  <use href="#i-full" />
                </svg>
                <span>Ecrã inteiro</span>
              </button>
              <button
                className="glass round"
                id="cvClose"
                aria-keyshortcuts="Escape"
                data-cancel=""
                aria-label="Fechar visualizador"
                data-tip="Fechar (Esc)"
                autoFocus
              >
                <svg className="icon" aria-hidden="true" focusable="false">
                  <use href="#i-close" />
                </svg>
              </button>
            </div>
          </div>
          <div className="viewports">
            <section className="version" data-version="old" aria-labelledby="oldTitle">
              <div className="versionHead">
                <h3 id="oldTitle">Versão antiga</h3>
                <button className="filePick" data-pick="old">
                  Escolher PDF
                </button>
                <input type="file" id="file-old" accept="application/pdf,.pdf" hidden />
              </div>
              <div className="paper" />
            </section>
            <section className="version" data-version="new" aria-labelledby="newTitle">
              <div className="versionHead">
                <h3 id="newTitle">Versão actualizada</h3>
                <button className="filePick" data-pick="new">
                  Escolher PDF
                </button>
                <input type="file" id="file-new" accept="application/pdf,.pdf" hidden />
              </div>
              <div className="paper" />
            </section>
          </div>
          <p className="viewerNote">
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-shield" />
            </svg>
            <span>
              Se o CV não aparecer, usa «Escolher PDF». Os ficheiros ficam neste dispositivo.
            </span>
          </p>
          <span className="sr" id="cvLive" role="status" />
        </section>
      </dialog>
    </>
  );
}

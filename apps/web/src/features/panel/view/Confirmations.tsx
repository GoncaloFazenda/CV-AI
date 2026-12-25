export function Confirmations() {
  return (
    <>
      <dialog id="readback" className="reviewSheet" aria-labelledby="readbackTitle">
        <div className="reviewTop">
          <h2 id="readbackTitle">Rever dados</h2>
          <button className="glass round" data-cancel="" aria-label="Fechar revisão">
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-close" />
            </svg>
          </button>
        </div>
        <div className="scroller" id="approvedCopy" tabIndex={0} autoFocus />
        <div className="reviewFoot">
          <button id="returnEditor" className="pill">
            Editar
          </button>
          <button id="acceptPackage" className="glass pill primary" aria-describedby="approvalHelp">
            Aprovar sem enviar
          </button>
          <span className="sr" id="approvalHelp">
            Aprova apenas esta versão neste navegador. Não envia a candidatura.
          </span>
        </div>
      </dialog>
      <dialog
        id="resetBox"
        className="glass confirm"
        aria-labelledby="resetTitle"
        aria-describedby="resetText"
      >
        <div className="dialogIcon">
          <svg className="icon" aria-hidden="true" focusable="false">
            <use href="#i-reset" />
          </svg>
        </div>
        <h2 id="resetTitle">Repor dados locais?</h2>
        <p id="resetText">
          Apaga as vagas guardadas, as leituras, os rascunhos, as notas e o histórico das
          candidaturas neste navegador. Mantém os anúncios, as avaliações e o histórico de pesquisa.
        </p>
        <div className="choices">
          <button className="glass pill" data-cancel="" autoFocus>
            Cancelar
          </button>
          <button className="glass pill primary" id="resetYes">
            Repor
          </button>
        </div>
      </dialog>
      <dialog
        id="erase"
        className="glass confirm"
        aria-labelledby="eraseTitle"
        aria-describedby="eraseCopy"
      >
        <h2 id="eraseTitle">Apagar rascunho?</h2>
        <p id="eraseCopy" />
        <div className="choices">
          <button className="glass pill" data-cancel="" autoFocus>
            Cancelar
          </button>
          <button className="glass pill primary" id="eraseYes">
            Apagar
          </button>
        </div>
      </dialog>
    </>
  );
}

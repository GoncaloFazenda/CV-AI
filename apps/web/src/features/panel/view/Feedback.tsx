export function Feedback() {
  return (
    <>
      <div className="glass techPop" id="techPop" role="tooltip" hidden />
      <div id="decisionReceipt" aria-hidden="true" hidden />
      <div className="sr" id="live" role="status" aria-atomic="true" />
      <span id="estimateHint" hidden>
        Ver critérios da estimativa
      </span>
      <dialog id="voteOptions" aria-labelledby="fitLabel" aria-describedby="fitHint">
        <div id="voteScale" />
        <button
          type="button"
          className="round voteClose"
          data-cancel=""
          aria-label="Fechar avaliação"
        >
          <svg className="icon" aria-hidden="true" focusable="false">
            <use href="#i-close" />
          </svg>
        </button>
      </dialog>
      <dialog id="scoreNotes" aria-labelledby="scoreHeading">
        <div className="scoreTop">
          <h2 id="scoreHeading">
            {'Encaixe estimado '}
            <strong id="scoreValue" />
          </h2>
          <button
            type="button"
            className="round"
            data-cancel=""
            autoFocus
            aria-label="Fechar explicação"
          >
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-close" />
            </svg>
          </button>
        </div>
        <div className="explanation" tabIndex={0} role="region" aria-label="Critérios de encaixe">
          <dl id="scoreCriteria" />
          <p id="scoreBasis" />
          <p>
            A nota compara a vaga com as tuas preferências. Não indica a probabilidade de
            contratação.
          </p>
        </div>
      </dialog>
    </>
  );
}

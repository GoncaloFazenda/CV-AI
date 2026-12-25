export function Rail() {
  return (
    <>
      {'    '}
      <section className="listpane" id="listpane" aria-label="Lista de vagas">
        <div id="listWindow">
          <div id="edgeVeil" aria-hidden="true" hidden />
          <div id="list" className="scroller rail" />
          <div id="stream" className="scroller rail" hidden />
          <div className="empty" id="empty" hidden>
            <div className="emptyIcon" id="emptyIcon" />
            <h2 id="emptyTitle">Sem vagas</h2>
            <button className="glass pill" data-action="onlyRead" hidden>
              Ver nas lidas
            </button>
            <button className="glass pill" data-action="all">
              Ver todas as vagas
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

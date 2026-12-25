export function Appearance() {
  return (
    <>
      <section id="appearance" popover="auto" role="dialog" aria-labelledby="appearanceTitle">
        <div className="lookHead">
          <h2 id="appearanceTitle">Aparência</h2>
          <button
            className="round"
            type="button"
            aria-label="Fechar aparência"
            popoverTarget="appearance"
            popoverTargetAction="hide"
          >
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-close" />
            </svg>
          </button>
        </div>
        <button className="lookSwitch" type="button" role="switch" aria-checked="false" id="monoUI">
          Interface monocromática
          <span aria-hidden="true" />
        </button>
        <div className="lookWall">
          <label id="sceneLabel" htmlFor="sceneChoice">
            Fundo
          </label>
          <button
            id="sceneChoice"
            type="button"
            aria-haspopup="listbox"
            aria-controls="sceneOptions"
            aria-labelledby="sceneLabel sceneName"
            aria-expanded="false"
          >
            <span className="swatch" aria-hidden="true" />
            <span id="sceneName" />
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-down" />
            </svg>
          </button>
          <div id="sceneOptions" role="listbox" aria-labelledby="sceneLabel" hidden />
        </div>
        <button
          className="lookSwitch"
          type="button"
          role="switch"
          aria-checked="true"
          id="monoScene"
        >
          Fundo monocromático
          <span aria-hidden="true" />
        </button>
      </section>
    </>
  );
}

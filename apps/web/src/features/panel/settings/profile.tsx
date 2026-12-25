'use client';
import { profileSchema, type ProfileKey } from '../profile-schema';
import { bindProfile } from '../behaviour/profile';
import { usePreference } from './use-preference';

function ProfileField({ field }: { field: ProfileKey }) {
  const [label, type, maxLength] = profileSchema[field];
  const id = 'profile-' + field;
  const hint = 'profileHint-' + field;
  return (
    <div className="entry">
      <div className="entryLabel">
        <label htmlFor={id}>{label}</label>
        <span className="fieldHint" id={hint} />
      </div>
      <input
        id={id}
        data-profile-field={field}
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="off"
        maxLength={maxLength}
        type={type}
        aria-describedby={hint}
      />
    </div>
  );
}

export function ProfilePage() {
  usePreference('applicationProfile', bindProfile);
  return (
    <section
      className="scroller preferencePane"
      id="applicationProfile"
      tabIndex={0}
      aria-labelledby="profileTitle"
    >
      <div className="profileWrap">
        <div className="searchHead">
          <h2 id="profileTitle">Perfil de candidatura</h2>
          <button className="pill glass" id="importProfile">
            Importar JSON
          </button>
          <input type="file" id="profileFile" accept=".json,application/json" hidden />
        </div>
        <p>
          Os dados que confirmares ficam neste navegador e preenchem novos rascunhos. Nos
          anteriores, escolhes se queres preencher os campos vazios.
        </p>
        <p id="profileUpdate" role="status" aria-atomic="true" />
        <div className="fieldGrid" id="profileMain">
          <ProfileField field="fullName" />
          <ProfileField field="email" />
          <ProfileField field="phone" />
          <ProfileField field="github" />
        </div>
        <details id="splitName">
          <summary>
            Nome em campos separados
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-down" />
            </svg>
          </summary>
          <p>
            Preenche apenas se quiseres usar o nome próprio e o apelido em formulários que os pedem
            em separado.
          </p>
          <div className="fieldGrid" id="profileNames">
            <ProfileField field="firstName" />
            <ProfileField field="lastName" />
          </div>
        </details>
        <div className="profileActions">
          <button id="undoProfile" className="pill">
            Cancelar
          </button>
          <button id="saveProfile" className="glass pill primary">
            Guardar e confirmar
          </button>
        </div>
        <p className="profileNotice">
          Guardar não envia dados a nenhuma empresa. Para retirar um valor do perfil, apaga-o e
          guarda.
        </p>
        <details id="profileHelp">
          <summary>
            Como importar
            <svg className="icon" aria-hidden="true" focusable="false">
              <use href="#i-down" />
            </svg>
          </summary>
          <p>
            Escolhe um JSON local até 16 KB. Revê os campos assinalados e seleciona «Guardar e
            confirmar». Se cancelares ou saíres das Definições, perdes as alterações por guardar.
          </p>
          <p>
            {'O objeto aceita apenas '}
            <code>version</code>
            {' igual a 1 e '}
            <code>fields</code>
            {'. Em '}
            <code>fields</code>
            {', usa '}
            <code>fullName</code>
            {', '}
            <code>email</code>
            {', '}
            <code>phone</code>
            {' e '}
            <code>github</code>
            {'. Também podes indicar '}
            <code>firstName</code>
            {' e '}
            <code>lastName</code>
            {' em separado.'}
          </p>
          <p>
            {'Cada campo contém '}
            <code>value</code>
            {' em texto e '}
            <code>confirmed</code>
            {
              ' como valor lógico. Só entram os campos confirmados. No telefone, inclui o indicativo do país, por exemplo +351. Para o GitHub, indica o endereço HTTPS do perfil. O LinkedIn fica de fora.'
            }
          </p>
          <pre>{'{"version":1,"fields":{"fullName":{"value":"","confirmed":false}}}'}</pre>
        </details>
      </div>
    </section>
  );
}

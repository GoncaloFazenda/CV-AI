import { countries } from '../catalog/markets';
import { publicPaths } from '../catalog/protocol';

const paths = Object.entries(publicPaths)
  .map(([domain, pattern]) => domain + '  ' + pattern.source)
  .join('\n');
export function EditionProtocol() {
  return (
    <details id="protocol">
      <summary>
        Formato de atualização
        <svg className="icon" aria-hidden="true" focusable="false">
          <use href="#i-down" />
        </svg>
      </summary>
      <p>
        Versão 1 · Um ficheiro até 1,8 MB. Inclui sempre as duas listas, mesmo que uma esteja vazia.
        Usa texto simples, sem dados pessoais nem endereços privados.
      </p>
      <pre>{'{"v":1,"jobs":[],"searches":[]}'}</pre>
      <h4>Vagas adicionais · jobs</h4>
      <p>
        {'Cada objeto inclui '}
        <code>id</code>
        {' (prefixo ext-, minúsculas, algarismos e hífen), '}
        <code>url</code>
        {', '}
        <code>date</code>
        {' (AAAA-MM-DD da consulta), '}
        <code>company</code>
        {', '}
        <code>title</code>
        {', '}
        <code>tech</code>
        {' (lista), '}
        <code>location</code>
        {' (local e presença), '}
        <code>mode</code>
        {' (remote ou hybrid), '}
        <code>origin</code>
        {' (pt, eu, america, foreign ou unknown), '}
        <code>language</code>
        {' (pt em Portugal, en ou unknown) e '}
        <code>requirements</code>
        {'. Opcionais — '}
        <code>valued</code>
        {', '}
        <code>country</code>
        {' (código de país em minúsculas) e '}
        <code>usState</code>
        {
          ' (duas letras maiúsculas, só para us). Indica o país e o estado apenas se o anúncio os identificar.'
        }
      </p>
      <p id="acceptedCountries">Países suportados · {Object.keys(countries).join(', ')}.</p>
      <p>Exclui ofertas totalmente presenciais.</p>
      <p>
        Confirma os critérios em Fontes antes de importar. Para corrigir uma vaga importada, mantém
        o ID e o URL e usa uma data igual ou posterior. A preparação é manual. A importação não
        atribui uma nota.
      </p>
      <h4>Consultas · searches</h4>
      <p>
        {'Cada objeto inclui '}
        <code>url</code>
        {', '}
        <code>title</code>
        {', '}
        <code>at</code>
        {' (UTC, AAAA-MM-DDThh:mm:ssZ), '}
        <code>phase</code>
        {' (ad, form, list, spec), '}
        <code>access</code>
        {' e '}
        <code>reason</code>
        {'. Opcionalmente, acrescenta '}
        <code>result</code>
        {' (added, duplicate, ineligible ou assess) e '}
        <code>note</code>.
      </p>
      <p>
        Combina ok com available, partial com login, script, redirect, restricted ou unknown, none
        com temporary ou unknown, blocked com restricted e uma nota que documente o bloqueio. Por
        dia de Lisboa vale a última consulta a cada URL. As mudanças de acesso aparecem na nota.
      </p>
      <h4>Endereços permitidos</h4>
      <p>
        HTTPS em caminhos públicos dos sites abaixo. Não são aceites parâmetros, fragmentos ou
        credenciais. O ficheiro não pode conter instruções nem preencher dados de candidatura.
      </p>
      <pre id="allowedPaths">{paths}</pre>
    </details>
  );
}

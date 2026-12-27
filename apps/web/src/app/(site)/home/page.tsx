import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import localFont from 'next/font/local';
import { ArrowDown, ArrowRight, ArrowUpRight, ArrowUp, Plus, ChevronDown } from 'lucide-react';
import { Button, ButtonLink, Notice } from '@cv-ai/ui';
import { PageScrollbar } from '../../../features/home/page-scrollbar';
import { Navigation } from '../../../features/home/navigation';
import portrait from '../../../features/home/art/amanhecer-vertical.webp';
import { redirect } from 'next/navigation';
import { currentOwner } from '../../../server/auth/panel';
import { authConfig } from '../../../server/auth/config';
import { highlights, total } from '../../../features/home/catalog';
import { Scene } from '../../../features/home/scene';
import { Flight } from '../../../features/home/flight';
import { Journey } from '../../../features/home/journey';
import { Simulator } from '../../../features/home/simulator';
import sky from '../../../features/home/art/amanhecer.webp';
import styles from '../../../features/home/home.module.css';

const display = localFont({
  src: '../../../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--home-type',
});

const title = 'Vagas de tecnologia e candidaturas num só lugar';
const description =
  'Compara vagas de tecnologia, explora o custo de vida em diferentes cidades e acompanha cada candidatura. Experimenta o CV-AI sem criar conta.';
export const viewport: Viewport = { themeColor: '#010b21' };

export const metadata: Metadata = {
  title,
  description,
  twitter: { card: 'summary_large_image' },
  openGraph: {
    title: title + ' · CV-AI',
    description,
    type: 'website',
    locale: 'pt_PT',
    siteName: 'CV-AI',
  },
};

const questions = [
  [
    'Preciso de uma conta para experimentar?',
    'Podes explorar as vagas sem registo. As vagas que guardas, as tuas avaliações e os rascunhos sem conta ficam neste navegador. Se limpares os dados do site, perdes essas alterações.',
  ],
  [
    'O que significa a percentagem de encaixe?',
    'É uma estimativa baseada nas tecnologias, na experiência, na autonomia e nas condições da vaga. Sem conta, a comparação usa um perfil de referência. A percentagem não prevê as tuas hipóteses de contratação.',
  ],
  [
    'As vagas são reais?',
    'Sim. O catálogo reúne anúncios publicados por empresas e recrutadores. As vagas que precisam de confirmação ficam na Triagem, fora da pesquisa desta página. Algumas vagas podem já ter fechado. Usa a seta ao lado do cargo para consultar o anúncio original e confirmar as condições.',
  ],
  [
    'Como é calculado o custo de vida?',
    'O simulador subtrai ao valor líquido mensal a renda de uma casa inteira e as despesas estimadas para uma pessoa. Podes comparar um T1 e um T2. Na ficha de cada vaga com orçamento, encontras as hipóteses e as fontes usadas.',
  ],
  [
    'O CV-AI envia candidaturas por mim?',
    'Não. Podes guardar uma vaga, preparar um rascunho e rever o que escreveste antes de decidir se queres avançar. O envio fica sempre contigo.',
  ],
] as const;
const errors: Record<string, string> = {
  config: 'As contas ainda não estão configuradas neste ambiente.',
  session: 'Volta a entrar para acederes às tuas vagas.',
  callback: 'Não foi possível concluir o início de sessão. Tenta novamente.',
  unavailable: 'Não foi possível ligar ao serviço de autenticação.',
};

function Header({ login }: { login: boolean }) {
  return (
    <Navigation>
      {login ? (
        <form action="/auth/google" method="post">
          <Button type="submit" className={styles.enter} aria-label="Entrar com Google">
            Entrar<span> com Google</span>
            <ArrowUpRight size={17} aria-hidden />
          </Button>
        </form>
      ) : (
        <Button
          type="button"
          className={styles.enter}
          disabled
          title="Início de sessão temporariamente indisponível"
        >
          Entrar indisponível
        </Button>
      )}
    </Navigation>
  );
}

function Questions() {
  return (
    <section className={styles.faq} id="perguntas" aria-labelledby="questions">
      <h2 id="questions">
        Perguntas
        <br /> frequentes
      </h2>
      <div>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>
              {question}
              <Plus aria-hidden size={21} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ login?: string }>;
}) {
  const { login } = await searchParams;
  if (await currentOwner()) redirect('/vagas');
  const message = login && Object.hasOwn(errors, login) ? errors[login] : null;
  return (
    <div id="inicio" className={['site-scroll', styles.page, display.variable].join(' ')}>
      <a className="skip" href="#conteudo">
        Saltar para o conteúdo
      </a>
      <div id="topo" />
      <Header login={!!authConfig()} />
      <main id="conteudo">
        <Journey offers={highlights} after={<Questions />} simulator={<Simulator />}>
          <Scene name="partida" title="headline">
            <div className={styles.hero}>
              <picture className={styles.sky}>
                <source
                  media="(max-width:540px), (max-width:760px) and (min-height:521px)"
                  srcSet={portrait.src}
                />
                <Image
                  src={sky}
                  alt=""
                  draggable={false}
                  unoptimized
                  fetchPriority="high"
                  loading="eager"
                />
              </picture>
              <div className={styles.stage}>
                <Flight />
                <div data-narration="" className={styles.pitch}>
                  <h1 id="headline">
                    Dá <em>rumo</em> à tua
                    <br /> procura de emprego.
                  </h1>
                  <p>
                    Compara vagas de tecnologia, simula o custo de vida e acompanha as tuas
                    candidaturas num só lugar.
                  </p>
                  <div className={styles.actions}>
                    <ButtonLink href="/explorar" tone="primary" className={styles.cta}>
                      Explorar sem conta <ArrowRight size={19} aria-hidden />
                    </ButtonLink>
                    <a href="#pesquisa">
                      Conhecer o CV-AI <ArrowDown size={16} aria-hidden />
                    </a>
                  </div>
                  <small>{total} vagas para explorar · Sem registo</small>
                  {message && <Notice error>{message}</Notice>}
                </div>
              </div>
              <a className={styles.descend} href="#pesquisa" aria-label="Ver como funciona">
                <ChevronDown size={24} />
              </a>
            </div>
          </Scene>
        </Journey>
      </main>
      <footer className={styles.footer}>
        <a href="#topo" className={styles.wordmark}>
          <Image unoptimized width={32} height={32} alt="" src="/icon.svg" /> CV-AI
        </a>
        <nav aria-label="Mais no CV-AI">
          <a href="/explorar">Vagas</a>
          <a href="/explorar/triagem">Triagem</a>
          <a href="/explorar/candidaturas">Candidaturas</a>
          <a href="/explorar/historico">Histórico</a>
          <a href="/sistema">Sistema visual</a>
        </nav>
        <a href="#topo" aria-label="Voltar ao topo">
          <ArrowUp size={18} />
        </a>
      </footer>
      <PageScrollbar />
    </div>
  );
}

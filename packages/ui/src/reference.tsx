'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Type,
  Layers,
  MousePointer2,
  Gauge,
  Shapes,
  Ruler,
  Activity,
  Bookmark,
  Check,
  ArrowLeft,
  ArrowRight,
  Monitor,
} from 'lucide-react';
import { Button, IconButton } from './controls';
import { Surface, Meter, Tag } from './surfaces';

const chapters = [
  ['materiais', 'Materiais', Layers],
  ['tipografia', 'Tipografia', Type],
  ['geometria', 'Espaço e bordas', Ruler],
  ['acoes', 'Botões e ícones', MousePointer2],
  ['selecao', 'Seleção', Shapes],
  ['encaixe', 'Encaixe', Gauge],
  ['movimento', 'Movimento', Activity],
  ['estados', 'Estados', Monitor],
] as const;

export function Reference({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>('materiais');
  useEffect(() => {
    const root = ref.current!;
    const scroller = root.closest('.site-scroll') ?? window;
    const elements = chapters.map(([id]) => root.querySelector<HTMLElement>('#' + id));
    function measure() {
      const offset = scroller instanceof Element ? scroller.getBoundingClientRect().top : 0;
      const atEnd =
        scroller instanceof Element &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
      const chapter = atEnd
        ? elements.at(-1)
        : elements.filter((el) => el && el.getBoundingClientRect().top - offset <= 140).at(-1);
      const id = chapter?.id ?? 'materiais';
      setActive(id);
    }
    measure();
    scroller.addEventListener('scroll', measure, { passive: true });
    return () => scroller.removeEventListener('scroll', measure);
  }, []);
  useEffect(() => {
    const link = ref.current?.querySelector<HTMLElement>('nav a[aria-current]');
    const nav = link?.parentElement;
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const item = link.getBoundingClientRect();
    const frame = nav.getBoundingClientRect();
    if (item.left >= frame.left && item.right <= frame.right) return;
    nav.scrollBy({
      left: item.left - frame.left - (frame.width - item.width) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }, [active]);
  return (
    <div ref={ref} className="ui-reference">
      <nav aria-label="Secções do sistema visual">
        {chapters.map(([id, title, Icon]) => (
          <a href={'#' + id} key={id} aria-current={active === id ? 'location' : undefined}>
            <Icon size={17} aria-hidden />
            {title}
          </a>
        ))}
      </nav>
      <div className="ui-gallery">{children}</div>
    </div>
  );
}

const styles = [
  ['Título de página', 'Sistema visual', 40, 650, 1.14],
  ['Título de vaga', 'Frontend Developer', 22, 650, 1.2],
  ['Secção', 'O que vais fazer', 19, 650, 1.25],
  ['Corpo', 'Trabalho híbrido em Lisboa.', 16, 400, 1.5],
  ['Ação', 'Guardar', 15.36, 510, 1.15],
  ['Legenda', 'Salário bruto anual', 13, 450, 1.35],
] as const;
export function TypeScale() {
  return (
    <Surface className="ui-sample" id="tipografia">
      <h2>Tipografia</h2>
      <p>
        Títulos compactos e corpo com espaço para seguir a linha. No Windows, usamos Segoe UI. Nos
        dispositivos Apple, o tipo de letra do sistema.
      </p>
      <div className="ui-type-list">
        {styles.map(([role, sample, size, weight, leading]) => (
          <div key={role}>
            <span
              style={{
                fontSize: size / 16 + 'rem',
                fontWeight: weight,
                lineHeight: leading,
                letterSpacing: size >= 19 ? '-.044em' : '-.018em',
              }}
            >
              {sample}
            </span>
            <small>
              {role} · {size.toLocaleString('pt-PT')} px · {weight} ·{' '}
              {leading.toLocaleString('pt-PT')}
            </small>
          </div>
        ))}
      </div>
      <p>
        As medidas indicam tamanho, peso e altura de linha relativa. A escala parte de 16 px. Em
        títulos estreitos, reduz o tamanho antes de sacrificar espaço para os controlos.
      </p>
    </Surface>
  );
}

export function Geometry() {
  return (
    <>
      <h3>Cantos e contornos</h3>
      <div className="ui-radii">
        {[
          [10, 'Etiqueta'],
          [14, 'Campo'],
          [22, 'Painel'],
          [30, 'Ficha'],
          [999, 'Botão'],
        ].map(([n, label]) => (
          <div key={n}>
            <i style={{ borderRadius: n + 'px' }} />
            {label}
            <small>{n === 999 ? 'Cápsula' : n + ' px'}</small>
          </div>
        ))}
      </div>
      <p>
        O contorno de vidro tem uma aresta de 1 px. O reflexo é mais forte no canto superior
        esquerdo. No foco por teclado, o anel fica 3 px fora do botão.
      </p>
    </>
  );
}

export function GaugeLab() {
  const [value, setValue] = useState(80);
  return (
    <Surface className="ui-sample" id="encaixe">
      <h2>Encaixe</h2>
      <p>Move o indicador para comparar os três intervalos. O número acompanha sempre a cor.</p>
      <div className="ui-meter-lab" data-tone={value < 60 ? 'low' : value < 75 ? 'mid' : 'high'}>
        <div>
          Encaixe <strong>{value}%</strong>
        </div>
        <Meter label="Encaixe de referência" value={value} />
        <input
          aria-label="Percentagem de encaixe"
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
        />
        <div className="ui-row">
          {[50, 70, 80].map((n) => (
            <Button key={n} onClick={() => setValue(n)} aria-pressed={value === n}>
              {n}%
            </Button>
          ))}
        </div>
      </div>
      <p>
        Até 59% usamos coral. De 60 a 74%, âmbar. A partir de 75%, verde. A barra de 8 px usa três
        reflexos e sete bolhas. O movimento pára fora de vista. Sem estimativa, omite a barra.
      </p>
      <code>Meter · value · label</code>
    </Surface>
  );
}

export function MotionLab() {
  const [saved, setSaved] = useState(false);
  const [turn, setTurn] = useState(0);
  return (
    <Surface className="ui-sample" id="movimento">
      <h2>Movimento</h2>
      <p>
        Experimenta as setas. Os cartões partilham a mesma área e a posição dos comandos fica fixa.
      </p>
      <div className="ui-motion-card" key={turn}>
        <div className="ui-row">
          <Tag matched>
            <Check size={14} aria-hidden />
            React
          </Tag>
          <Tag>Node.js</Tag>
        </div>
        <strong>{turn % 2 === 0 ? 'Frontend Developer' : 'Product Engineer'}</strong>
        <span>{turn % 2 === 0 ? 'Lisboa · Híbrido' : 'Portugal · Remoto'}</span>
      </div>
      <div className="ui-row">
        <IconButton label="Anterior" onClick={() => setTurn((n) => n - 1)}>
          <ArrowLeft />
        </IconButton>
        <IconButton label="Seguinte" onClick={() => setTurn((n) => n + 1)}>
          <ArrowRight />
        </IconButton>
        <Button aria-pressed={saved} onClick={() => setSaved(!saved)}>
          {saved ? 'Guardada' : 'Guardar'}
          <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
        </Button>
      </div>
      <dl className="ui-specs">
        <div>
          <dt>Pressão</dt>
          <dd>90 ms · escala 95,5%</dd>
        </div>
        <div>
          <dt>Regresso</dt>
          <dd>320 ms · curva elástica</dd>
        </div>
        <div>
          <dt>Menu do painel</dt>
          <dd>362 ms a abrir · 244 ms a fechar</dd>
        </div>
        <div>
          <dt>Seleção no painel</dt>
          <dd>375 ms · indicador deslizante</dd>
        </div>
      </dl>
      <p>
        O foco acompanha o teclado. Com movimento reduzido, conserva a confirmação por texto e
        suprime a deslocação.
      </p>
    </Surface>
  );
}
export function ButtonSpecs() {
  return (
    <>
      <div className="ui-row">
        <code>IconButton · 46 × 46 px</code>
      </div>
      <p>
        Vidro para navegação e ações secundárias. Branco com texto escuro para a decisão principal.
        Usa ícones de 21 px e traço de 1,85 px nos botões redondos.
      </p>
      <dl className="ui-specs">
        <div>
          <dt>Rato</dt>
          <dd>Reflexo acompanha o ponteiro</dd>
        </div>
        <div>
          <dt>Teclado</dt>
          <dd>Foco exterior visível</dd>
        </div>
        <div>
          <dt>Toque</dt>
          <dd>Alvo mínimo de 44 px</dd>
        </div>
      </dl>
    </>
  );
}

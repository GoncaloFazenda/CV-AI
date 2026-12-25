export function Glyph({ name }: { name: string }) {
  return (
    <svg className="icon" aria-hidden="true" focusable="false">
      <use href={'#i-' + name} />
    </svg>
  );
}

export function Monogram({ company, i }: { company: string; i: number }) {
  return (
    <span className={'mark monogram brand-' + (i % 3)} aria-hidden="true">
      {company
        .split(' ')
        .map((word) => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()}
    </span>
  );
}

export function Empty({
  label,
  glyph,
  hint,
  lane = false,
}: {
  label: string;
  glyph: string;
  hint: string;
  lane?: boolean;
}) {
  return (
    <p className={lane ? undefined : 'feedEmpty'}>
      {label}
      <span className="mobileFeedIcon">
        <Glyph name={glyph} />
      </span>
      <span className="mobileFeedHint">{hint}</span>
    </p>
  );
}

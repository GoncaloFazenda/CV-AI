import {
  Aperture,
  AudioLines,
  Boxes,
  Feather,
  Layers3,
  Mountain,
  Orbit,
  Waves,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const marks: Record<string, LucideIcon> = {
  'Lume Studio': Aperture,
  Orla: Waves,
  'Forma Norte': Boxes,
  Ria: Layers3,
  Éter: Orbit,
  'Alva Labs': Mountain,
  'Linha Clara': Feather,
  'Atlas Sul': AudioLines,
};

export function CompanyMark({ company }: { company: string }) {
  const Symbol = marks[company];
  return (
    <span aria-hidden="true" className="company-mark" data-mark={company.split(' ')[0]}>
      {Symbol ? <Symbol strokeWidth={1.85} /> : company.slice(0, 1).toUpperCase()}
    </span>
  );
}

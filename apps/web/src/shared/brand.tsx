import { PageMenu, type MenuSection } from './page-menu';
import Image from 'next/image';
import Link from 'next/link';

export function Brand({ href = '/home', sections }: { href?: string; sections?: MenuSection[] }) {
  const icon = <Image unoptimized src="/icon.svg" width={40} height={40} alt="" priority />;
  if (href !== '/home')
    return (
      <div className="brand">
        <Link href="/home" aria-label="CV-AI, início">
          {icon}
        </Link>
        <Link
          href={href}
          aria-label={
            href === '/vagas' ? 'CV-AI, voltar ao painel de vagas' : 'CV-AI, sistema visual'
          }
        >
          CV-AI
        </Link>
      </div>
    );
  return (
    <div className="brand">
      {sections ? (
        <a href="#topo" aria-label="CV-AI, início">
          {icon}
        </a>
      ) : (
        <Link href="/home" aria-label="CV-AI, início">
          {icon}
        </Link>
      )}
      <PageMenu sections={sections} />
    </div>
  );
}

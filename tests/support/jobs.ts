import type { Job, NewJob, Profile } from '@cv-ai/contracts';

export const exampleProfile: Profile = {
  name: 'Alex Costa',
  role: 'Frontend Developer',
  location: 'Lisboa',
  technologies: [
    'React',
    'TypeScript',
    'Node.js',
    'CSS',
    'Figma',
    'Next.js',
    'Git',
    'SQL',
    'REST',
    'Jest',
  ],
};

const cases: NewJob[] = [
  {
    title: 'Frontend Engineer',
    company: 'Lume Studio',
    location: 'Lisboa',
    workMode: 'hybrid',
    salary: '42 000 – 55 000 € brutos/ano',
    url: null,
    technologies: ['React', 'TypeScript', 'CSS', 'Figma', 'Playwright'],
    description:
      'Desenha e desenvolve a experiência de um editor de vídeo no browser. A equipa junta engenharia, design e investigação para tornar a edição mais simples, desde o primeiro corte até à exportação.\n\nVais criar componentes acessíveis em React, medir o desempenho da linha temporal e testar interações com rato, teclado e toque. Há revisão de código a pares e tempo reservado para melhorar o sistema de design.\n\nA equipa encontra-se em Lisboa duas vezes por semana. O horário é flexível, com uma janela de colaboração entre as 10h e as 15h.',
  },
  {
    title: 'Product Engineer',
    company: 'Orla',
    location: 'Portugal',
    workMode: 'remote',
    salary: '3 200 – 4 200 € brutos/mês',
    url: null,
    technologies: ['Next.js', 'Node.js', 'SQL', 'React', 'TypeScript', 'Docker'],
    description:
      'A equipa cria mapas interativos para quem trabalha no mar. Vais desenvolver as vistas de previsão, desenhar novas APIs e acompanhar a passagem a produção.\n\nProcuramos experiência com produtos de dados, autonomia para decidir com design e vontade de testar as decisões com utilizadores. O trabalho é remoto em Portugal.',
  },
  {
    title: 'UI Developer',
    company: 'Forma Norte',
    location: 'Porto',
    workMode: 'hybrid',
    salary: null,
    url: null,
    technologies: ['React', 'Figma', 'CSS', 'Git'],
    description:
      'Mantém a biblioteca de componentes partilhada pelo site e pelo painel interno. Acompanha o design desde o primeiro protótipo, documenta cada componente e valida acessibilidade.\n\nA equipa reúne-se no Porto às quartas-feiras.',
  },
  {
    title: 'Full Stack Engineer',
    company: 'Ria',
    location: 'Aveiro',
    workMode: 'onsite',
    salary: '38 000 – 46 000 € brutos/ano',
    url: null,
    technologies: ['TypeScript', 'REST', 'Vue', 'SQL', 'Python'],
    description:
      'Cria ferramentas para equipas de logística planearem operações portuárias. Há trabalho na interface de planeamento e na integração de dados de sensores. A função é presencial em Aveiro.',
  },
  {
    title: 'Engenheiro de Software',
    company: 'Éter',
    location: 'Coimbra',
    workMode: 'hybrid',
    salary: null,
    url: null,
    technologies: ['Angular', 'TypeScript', 'Java', 'Jest'],
    description:
      'Desenvolve o portal de uma rede de bibliotecas. O foco está na pesquisa acessível e no desempenho em dispositivos mais antigos. O número de dias presenciais está por definir.',
  },
  {
    title: 'Mobile Engineer',
    company: 'Alva Labs',
    location: 'União Europeia',
    workMode: 'remote',
    salary: '46 000 – 59 000 € brutos/ano',
    url: null,
    technologies: ['Expo', 'React Native', 'TypeScript', 'REST'],
    description:
      'Constrói experiências de leitura para telemóveis e tablets. A equipa distribui-se por vários países europeus e colabora em inglês, sobretudo por escrito.',
  },
  {
    title: 'Design Engineer',
    company: 'Linha Clara',
    location: 'Braga',
    workMode: 'remote',
    salary: null,
    url: null,
    technologies: ['Figma', 'React', 'CSS', 'Three.js'],
    description:
      'Desenvolve protótipos e ferramentas de visualização para equipas de arquitetura. Colabora com uma equipa de design pequena e participa nos testes de usabilidade.',
  },
  {
    title: 'React Developer',
    company: 'Atlas Sul',
    location: 'Faro',
    workMode: 'hybrid',
    salary: '30 – 40 €/hora',
    url: null,
    technologies: ['React', 'TypeScript', 'REST', 'Vitest'],
    description:
      'Cria uma aplicação para gerir reservas de experiências locais. O contrato de prestação de serviços inclui reuniões quinzenais no escritório. O número de horas faturáveis é combinado com a equipa.',
  },
];

export function exampleJobs(now: Date): Job[] {
  const ago = (minutes: number) => new Date(now.valueOf() - minutes * 60_000).toISOString();
  return cases.map((item, index) => ({
    ...item,
    id: 'db8dce2c-b6ad-4812-92e4-0e05022a0b0' + index,
    createdAt: ago([0, 5, 50, 1440, 1540, 2880, 3000, 4400][index] ?? index),
    readAt: index >= 5 ? ago(100 + index) : null,
    savedAt: index === 5 || index === 6 ? ago(80 + index) : null,
    rating: index === 5 ? 4 : null,
  }));
}

// Import and display share the same six fields. A full name is never split by inference.
export const profileSchema = {
  fullName: ['Nome completo', 'text', 160],
  email: ['Email', 'email', 254],
  phone: ['Telefone', 'tel', 32],
  github: ['GitHub', 'url', 180],
  firstName: ['Nome próprio', 'text', 100],
  lastName: ['Apelido', 'text', 100],
} as const;
export type ProfileKey = keyof typeof profileSchema;

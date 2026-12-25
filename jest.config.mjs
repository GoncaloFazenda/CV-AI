const config = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/unit', '<rootDir>/tests/components'],
  transform: {
    '^.+\\.[tj]sx?$': [
      '@swc/jest',
      {
        jsc: {
          target: 'es2022',
          parser: { syntax: 'typescript', tsx: true },
          transform: { react: { runtime: 'automatic' } },
        },
      },
    ],
  },
  clearMocks: true,
  setupFilesAfterEnv: ['<rootDir>/tests/jest.setup.ts'],
  moduleNameMapper: {
    '^server-only$': '<rootDir>/tests/server-only.ts',
    '^@cv-ai/(core|ui|contracts)$': '<rootDir>/packages/$1/src/index.ts',
    '\\.css$': '<rootDir>/tests/styles.ts',
  },
};
export default config;

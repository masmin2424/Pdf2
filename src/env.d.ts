/// <reference types="vite/client" />
/// <reference types="msw/vite/client" />

interface ImportMetaEnv {
  /** "true": /api calls are answered by the fake backend in src/mocks. */
  readonly VITE_API_MOCKS?: string;
}

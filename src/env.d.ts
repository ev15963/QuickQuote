/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public. Base URL of the API; empty means same origin. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

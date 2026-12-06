/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Colyseus server URL, e.g. ws://localhost:2567. Defaults to the page host on port 2567. */
  readonly VITE_SERVER_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

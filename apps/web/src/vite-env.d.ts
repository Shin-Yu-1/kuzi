/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TOSS_WIDGET_CLIENT_KEY?: string;
  readonly VITE_TOSS_CLIENT_KEY?: string;
  readonly VITE_BASE_URL?: string;
  readonly VITE_SUCCESS_URL?: string;
  readonly VITE_FAIL_URL?: string;
  readonly VITE_USE_MSW?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

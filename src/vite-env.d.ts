/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Umami website id. Blank disables analytics. */
  readonly VITE_UMAMI_WEBSITE_ID?: string;
  readonly VITE_UMAMI_SCRIPT_URL?: string;
  /** Trafast backend origin for the receipt check. Blank means this site's own origin. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/**
 * TypeScript definitions for هامش — Hamesh (MarginMD) SDK.
 * Zero-dependency browser review SDK with Arabic (RTL) & English (LTR) support.
 */

export type HameshLanguage = 'ar' | 'en';
export type HameshTheme = 'dark' | 'light' | 'emerald';
export type HameshSide = 'right' | 'left';
export type HameshHighlightStyle = 'amber' | 'sky' | 'emerald' | 'underline';
export type HameshShortcut = 'Alt+R' | 'Alt+H' | 'Shift+Alt+R';
export type HameshReviewType = 'change' | 'add' | 'remove' | 'question' | 'approve';
export type HameshPriority = 'normal' | 'high' | 'low';
export type HameshReviewStatus = 'open' | 'resolved';

export interface HameshSettings {
  lang: HameshLanguage;
  theme: HameshTheme;
  side: HameshSide;
  highlightStyle: HameshHighlightStyle;
  showHighlights: boolean;
  showSelectionPill: boolean;
  shortcut: HameshShortcut;
  defaultType: HameshReviewType;
  autoSync: boolean;
  author: string;
  reviewFile: string;
}

export interface HameshInitOptions {
  /** Logical project identifier used for localStorage namespacing and Markdown headers. */
  project?: string;
  /** Unique identifier for the current page or route (used to filter in-page highlights). */
  pageId?: string;
  /** Human-readable title for the current page. */
  pageTitle?: string;
  /** Source file path (e.g. `src/pages/Home.tsx` or `docs/guide.md`) written to Markdown output. */
  sourceFile?: string;
  /** Output Markdown filename (default: `'hamesh-reviews.md'`). */
  reviewFile?: string;
  /** Server endpoint for syncing reviews (set to `''` or `null` to disable server sync). */
  syncEndpoint?: string | null;
  /** Server health-check endpoint (set to `''` or `null` to disable probing). */
  healthEndpoint?: string | null;
  /** Optional access code sent in the `X-Hamesh-Code` header. */
  accessCode?: string;
  /** CSS selectors ignored when capturing text selections and rendering highlights. */
  ignoreSelectors?: string[];
  /** Initial interface language (`'ar'` or `'en'`) if the user has not saved a preference. */
  lang?: HameshLanguage | null;
  /** Automatically sync changes to the server or linked `.md` file (default: `true`). */
  autoSync?: boolean;
}

export interface HameshPageContext {
  pageId?: string;
  pageTitle?: string;
  sourceFile?: string;
}

export interface HameshReviewInput {
  quote: string;
  prefix?: string;
  suffix?: string;
  section?: string;
  type?: HameshReviewType;
  priority?: HameshPriority;
  note: string;
  replacement?: string;
}

export interface HameshReview {
  id: string;
  project: string;
  pageId: string;
  pageTitle: string;
  pageUrl: string;
  sourceFile: string;
  section: string;
  quote: string;
  prefix: string;
  suffix: string;
  type: HameshReviewType;
  priority: HameshPriority;
  note: string;
  replacement: string;
  author: string;
  status: HameshReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HameshMarkdownOptions {
  onlyOpen?: boolean;
}

export interface HameshStateSnapshot {
  reviews: HameshReview[];
  openCount: number;
  resolvedCount: number;
  isOpen: boolean;
  settings: HameshSettings;
  serverAvailable: boolean;
  fileLinked: boolean;
  pageId: string;
}

export type HameshStateListener = (state: HameshStateSnapshot) => void;

export interface HameshInstance {
  config: Required<Pick<HameshInitOptions, 'project' | 'pageId' | 'pageTitle' | 'sourceFile' | 'reviewFile' | 'accessCode' | 'ignoreSelectors' | 'autoSync'>> & {
    syncEndpoint: string | null;
    healthEndpoint: string | null;
    lang: HameshLanguage | null;
  };
  settings: HameshSettings;
  reviews: HameshReview[];
  serverAvailable: boolean;
  drawerOpen: boolean;
  readonly effectiveReviewFile: string;

  getState(): HameshStateSnapshot;
  subscribe(listener: HameshStateListener): () => void;
  setPage(pageContext: HameshPageContext): void;
  refreshHighlights(): void;
  destroy(): void;

  openDrawer(): void;
  closeDrawer(): void;
  jumpToReview(id: string): void;
  toast(message: string): void;

  addReview(input: HameshReviewInput): Promise<HameshReview>;
  updateReview(id: string, patch: Partial<HameshReview>): Promise<HameshReview | null>;
  deleteReview(id: string): Promise<void>;
  clearResolved(): Promise<void>;
  toggleResolve(id: string): Promise<void>;
  persistAll(silent?: boolean): Promise<void>;

  toMarkdown(opts?: HameshMarkdownOptions): string;
  toAgentPrompt(): string;
  linkOrSaveNativeFile(): Promise<boolean>;
  downloadMarkdown(): void;
  copyMarkdown(asAgentPrompt?: boolean): Promise<void>;
}

export interface HameshAPI {
  readonly version: string;
  init(options?: HameshInitOptions): HameshInstance | null;
  destroy(): void;
  readonly instance: HameshInstance | null;
  setLanguage(lang: HameshLanguage): void;
  setPage(pageContext: HameshPageContext): void;
  refreshHighlights(): void;
  subscribe(listener: HameshStateListener): () => void;
  toMarkdown(opts?: HameshMarkdownOptions): string;
  open(): void;
  close(): void;
}

export declare const Hamesh: HameshAPI;
export declare function initHamesh(options?: HameshInitOptions): HameshInstance | null;
export declare function destroyHamesh(): void;
export declare function setHameshPage(pageContext: HameshPageContext): void;
export declare function refreshHameshHighlights(): void;
export declare function setHameshLanguage(lang: HameshLanguage): void;
export declare function getHameshInstance(): HameshInstance | null;

export default Hamesh;

declare global {
  interface Window {
    Hamesh?: HameshAPI;
  }
}

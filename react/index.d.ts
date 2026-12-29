import type { Context, ReactElement, ReactNode } from 'react';
import type {
  HameshAPI,
  HameshInitOptions,
  HameshInstance,
  HameshLanguage,
  HameshMarkdownOptions,
  HameshPageContext,
  HameshReview as HameshReviewItem,
  HameshSettings,
} from '../sdk/hamesh.js';

export type {
  HameshAPI,
  HameshHighlightStyle,
  HameshInitOptions,
  HameshInstance,
  HameshLanguage,
  HameshMarkdownOptions,
  HameshPageContext,
  HameshPriority,
  HameshReview as HameshReviewItem,
  HameshReviewInput,
  HameshReviewStatus,
  HameshReviewType,
  HameshSettings,
  HameshShortcut,
  HameshSide,
  HameshStateListener,
  HameshStateSnapshot,
  HameshTheme,
} from '../sdk/hamesh.js';

export interface HameshProviderProps extends HameshInitOptions {
  /** Toggle Hamesh on/off (e.g. `enabled={process.env.NODE_ENV === 'development'}`). Defaults to `true`. */
  enabled?: boolean;
  /** Called whenever the list of reviews changes. */
  onReviewsChange?: (reviews: HameshReviewItem[]) => void;
  /** Optional children when used as a context provider. */
  children?: ReactNode;
}

export type HameshReviewProps = HameshProviderProps;

export interface UseHameshOptions extends HameshInitOptions {
  /** Toggle Hamesh on/off. Defaults to `true`. */
  enabled?: boolean;
  /** Called whenever the list of reviews changes. */
  onReviewsChange?: (reviews: HameshReviewItem[]) => void;
}

export interface UseHameshReturn {
  instance: HameshInstance | null;
  reviews: HameshReviewItem[];
  openCount: number;
  resolvedCount: number;
  isOpen: boolean;
  settings: HameshSettings | null;
  serverAvailable: boolean;
  fileLinked: boolean;
  pageId: string;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setLanguage: (lang: HameshLanguage) => void;
  setPage: (pageContext: HameshPageContext) => void;
  refreshHighlights: () => void;
  toMarkdown: (opts?: HameshMarkdownOptions) => string;
  downloadMarkdown: () => void;
  copyMarkdown: (asAgentPrompt?: boolean) => Promise<void>;
}

export declare const HameshContext: Context<UseHameshReturn | null>;
export declare function HameshProvider(props: HameshProviderProps): ReactElement | null;
export declare const HameshReview: typeof HameshProvider;
export declare function useHamesh(options?: UseHameshOptions): UseHameshReturn;
export declare const Hamesh: HameshAPI;

export default HameshReview;

'use client';

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Hamesh from '../sdk/hamesh.mjs';

const EMPTY_STATE = Object.freeze({
  reviews: [],
  openCount: 0,
  resolvedCount: 0,
  isOpen: false,
  settings: null,
  serverAvailable: false,
  fileLinked: false,
  pageId: '',
});

export const HameshContext = createContext(null);

function useHameshController(options = {}, enabled = true, onReviewsChange) {
  const [instance, setInstance] = useState(null);
  const [state, setState] = useState(EMPTY_STATE);

  const onReviewsChangeRef = useRef(onReviewsChange);
  onReviewsChangeRef.current = onReviewsChange;

  const {
    project = 'default-project',
    pageId,
    pageTitle,
    sourceFile,
    reviewFile = 'hamesh-reviews.md',
    syncEndpoint = '/api/hamesh/reviews',
    healthEndpoint = '/api/hamesh/health',
    accessCode = '',
    ignoreSelectors,
    lang = null,
    autoSync = true,
  } = options;

  const ignoreSelectorsKey = JSON.stringify(ignoreSelectors || ['.hm-root', 'aside', 'nav']);

  // Mount / destroy lifecycle (SSR-safe & React StrictMode-safe)
  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof document === 'undefined') {
      setInstance(null);
      setState(EMPTY_STATE);
      return undefined;
    }

    const parsedIgnoreSelectors = JSON.parse(ignoreSelectorsKey);
    const inst = Hamesh.init({
      project,
      pageId,
      pageTitle,
      sourceFile,
      reviewFile,
      syncEndpoint,
      healthEndpoint,
      accessCode,
      ignoreSelectors: parsedIgnoreSelectors,
      lang,
      autoSync,
    });

    if (!inst) return undefined;

    setInstance(inst);
    const initial = inst.getState();
    setState(initial);

    let prevReviewsJson = JSON.stringify(initial.reviews);
    const unsubscribe = inst.subscribe((next) => {
      setState(next);
      if (onReviewsChangeRef.current) {
        const nextJson = JSON.stringify(next.reviews);
        if (nextJson !== prevReviewsJson) {
          prevReviewsJson = nextJson;
          onReviewsChangeRef.current(next.reviews);
        }
      }
    });

    return () => {
      unsubscribe();
      inst.destroy();
      setInstance(null);
      setState(EMPTY_STATE);
    };
    // Intentionally exclude pageId/pageTitle/sourceFile/lang so route or language
    // changes update the live instance without remounting the DOM.
  }, [
    enabled,
    project,
    reviewFile,
    syncEndpoint,
    healthEndpoint,
    accessCode,
    ignoreSelectorsKey,
    autoSync,
  ]);

  // Sync SPA route / page metadata updates without remounting
  useEffect(() => {
    if (!instance) return;
    if (pageId !== undefined || pageTitle !== undefined || sourceFile !== undefined) {
      instance.setPage({ pageId, pageTitle, sourceFile });
    }
  }, [instance, pageId, pageTitle, sourceFile]);

  // Sync language prop changes
  useEffect(() => {
    if (!instance || (lang !== 'ar' && lang !== 'en')) return;
    Hamesh.setLanguage(lang);
  }, [instance, lang]);

  const open = useCallback(() => {
    (instance || Hamesh.instance)?.openDrawer();
  }, [instance]);

  const close = useCallback(() => {
    (instance || Hamesh.instance)?.closeDrawer();
  }, [instance]);

  const toggle = useCallback(() => {
    const inst = instance || Hamesh.instance;
    if (!inst) return;
    if (inst.drawerOpen) inst.closeDrawer();
    else inst.openDrawer();
  }, [instance]);

  const setLanguage = useCallback((nextLang) => {
    Hamesh.setLanguage(nextLang);
  }, []);

  const setPage = useCallback(
    (pageContext) => {
      (instance || Hamesh.instance)?.setPage(pageContext);
    },
    [instance]
  );

  const refreshHighlights = useCallback(() => {
    (instance || Hamesh.instance)?.refreshHighlights();
  }, [instance]);

  const toMarkdown = useCallback(
    (opts) => {
      const inst = instance || Hamesh.instance;
      return inst ? inst.toMarkdown(opts) : '';
    },
    [instance]
  );

  const downloadMarkdown = useCallback(() => {
    (instance || Hamesh.instance)?.downloadMarkdown();
  }, [instance]);

  const copyMarkdown = useCallback(
    async (asAgentPrompt = false) => {
      const inst = instance || Hamesh.instance;
      if (inst) await inst.copyMarkdown(asAgentPrompt);
    },
    [instance]
  );

  return useMemo(
    () => ({
      instance,
      reviews: state.reviews,
      openCount: state.openCount,
      resolvedCount: state.resolvedCount,
      isOpen: state.isOpen,
      settings: state.settings,
      serverAvailable: state.serverAvailable,
      fileLinked: state.fileLinked,
      pageId: state.pageId,
      open,
      close,
      toggle,
      setLanguage,
      setPage,
      refreshHighlights,
      toMarkdown,
      downloadMarkdown,
      copyMarkdown,
    }),
    [
      instance,
      state,
      open,
      close,
      toggle,
      setLanguage,
      setPage,
      refreshHighlights,
      toMarkdown,
      downloadMarkdown,
      copyMarkdown,
    ]
  );
}

/**
 * Mounts Hamesh (MarginMD) in any React application (Vite, Next.js, Remix, Astro, CRA).
 * Can be rendered standalone (`<HameshReview project="my-site" />`) or as a context
 * provider wrapping your app (`<HameshProvider project="my-site">{children}</HameshProvider>`).
 */
export function HameshProvider(props) {
  const {
    children = null,
    enabled = true,
    onReviewsChange,
    project,
    pageId,
    pageTitle,
    sourceFile,
    reviewFile,
    syncEndpoint,
    healthEndpoint,
    accessCode,
    ignoreSelectors,
    lang,
    autoSync,
  } = props;

  const value = useHameshController(
    {
      project,
      pageId,
      pageTitle,
      sourceFile,
      reviewFile,
      syncEndpoint,
      healthEndpoint,
      accessCode,
      ignoreSelectors,
      lang,
      autoSync,
    },
    enabled,
    onReviewsChange
  );

  return createElement(HameshContext.Provider, { value }, children);
}

export const HameshReview = HameshProvider;

/**
 * React hook for controlling and subscribing to Hamesh (MarginMD).
 * - Inside `<HameshProvider>` / `<HameshReview>`: call `useHamesh()` with no arguments.
 * - Standalone: pass options `useHamesh({ project: 'my-app', enabled: true })`.
 */
export function useHamesh(options) {
  const ctx = useContext(HameshContext);
  const standalone = options !== undefined;
  const controller = useHameshController(
    standalone ? options : {},
    standalone ? options.enabled !== false : false,
    standalone ? options.onReviewsChange : undefined
  );

  const [fallbackState, setFallbackState] = useState(() => {
    const inst = Hamesh.instance;
    return inst ? inst.getState() : EMPTY_STATE;
  });

  useEffect(() => {
    if (standalone || ctx) return undefined;
    const inst = Hamesh.instance;
    if (!inst) return undefined;
    setFallbackState(inst.getState());
    return inst.subscribe(setFallbackState);
  }, [standalone, ctx]);

  if (standalone) return controller;
  if (ctx) return ctx;

  const inst = Hamesh.instance;
  return {
    instance: inst,
    reviews: fallbackState.reviews,
    openCount: fallbackState.openCount,
    resolvedCount: fallbackState.resolvedCount,
    isOpen: fallbackState.isOpen,
    settings: fallbackState.settings,
    serverAvailable: fallbackState.serverAvailable,
    fileLinked: fallbackState.fileLinked,
    pageId: fallbackState.pageId,
    open: () => Hamesh.open(),
    close: () => Hamesh.close(),
    toggle: () => {
      const active = Hamesh.instance;
      if (!active) return;
      if (active.drawerOpen) active.closeDrawer();
      else active.openDrawer();
    },
    setLanguage: (nextLang) => Hamesh.setLanguage(nextLang),
    setPage: (pageContext) => Hamesh.setPage(pageContext),
    refreshHighlights: () => Hamesh.refreshHighlights(),
    toMarkdown: (opts) => Hamesh.toMarkdown(opts),
    downloadMarkdown: () => Hamesh.instance?.downloadMarkdown(),
    copyMarkdown: async (asAgentPrompt = false) => {
      await Hamesh.instance?.copyMarkdown(asAgentPrompt);
    },
  };
}

export { Hamesh };
export default HameshReview;

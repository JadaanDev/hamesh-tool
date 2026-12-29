/*!
 * هامش — Hamesh (MarginMD) v1.1.0
 * Standalone zero-dependency HTML text-selection review SDK with full Arabic (RTL)
 * & English (LTR) UI/UX, live Sidebar Customization Settings, and AI-ready .md export.
 *
 * License: MIT | https://github.com/JadaanDev/Hamesh
 */
(function (global) {
  'use strict';

  const VERSION = '1.1.0';
  const STORAGE_PREFIX = 'hamesh_marginmd_v1::';
  const SETTINGS_KEY = 'hamesh_marginmd_settings_v1';

  const I18N = {
    ar: {
      dir: 'rtl',
      brandAr: 'هامش',
      brandSub: 'MarginMD',
      addReview: 'إضافة ملاحظة',
      editReview: 'تعديل الملاحظة',
      reviewType: 'نوع الملاحظة',
      priority: 'الأولوية',
      notePlaceholder: 'اكتب ملاحظتك أو التعديل المطلوب هنا...',
      replacePlaceholder: 'اختياري: النص البديل المقترح بالضبط...',
      ctrlEnterHint: 'اضغط Ctrl+Enter للحفظ',
      cancel: 'إلغاء',
      saveReview: 'حفظ الملاحظة',
      tabPage: 'هذه الصفحة',
      tabAll: 'كل الصفحات',
      tabMd: 'معاينة .md',
      tabSettings: 'الإعدادات',
      statusOpen: 'مفتوح',
      statusResolved: 'مكتمل',
      statusAll: 'الكل',
      searchPlaceholder: 'ابحث في الملاحظات...',
      saveFileBtn: 'حفظ في ملف .md',
      downloadBtn: 'تحميل .md',
      copyPromptBtn: 'نسخ أمر الذكاء الاصطناعي + .md',
      copyMdBtn: 'نسخ .md',
      sectionLabel: 'القسم',
      suggestedLabel: 'النص المقترح:',
      resolve: 'إغلاق كمكتمل',
      reopen: 'إعادة فتح',
      edit: 'تعديل',
      locate: 'تحديد بالمستند',
      del: 'حذف',
      emptyTitle: 'لا توجد ملاحظات مطابقة هنا بعد.',
      emptyHint: 'حدد أي نص في الصفحة واضغط «إضافة ملاحظة» أو استخدم الاختصار',
      syncServer: (f) => `متصل ومُزامن تلقائياً مع ${f}`,
      syncFile: (f) => `مرتبط مباشرة بالملف ${f}`,
      syncLocal: 'حدد أي نص للمراجعة • اضغط «حفظ في ملف .md» للربط المباشر',
      toastNeedNote: 'يرجى كتابة ملاحظة أولاً',
      toastSavedSync: 'تم الحفظ والمزامنة إلى ملف .md',
      toastSavedLocal: 'تم الحفظ محلياً (اضغط حفظ .md للتصدير)',
      toastWrittenFile: (f) => `تمت الكتابة مباشرة إلى ${f}`,
      toastWriteErr: 'تعذرت الكتابة إلى الملف',
      toastDownloaded: (f) => `تم تحميل ${f}`,
      toastCopiedPrompt: 'تم نسخ أمر الذكاء الاصطناعي مع الملاحظات المفتوحة!',
      toastCopiedMd: 'تم نسخ ملف Markdown إلى الحافظة!',
      toastOtherPage: 'التظليل موجود في صفحة أخرى أو يمتد عبر عدة فقرات',
      toastSettingsSaved: 'تم تطبيق الإعدادات',
      toastClearedResolved: (n) => `تم حذف ${n} ملاحظة مكتملة`,
      toastSettingsReset: 'تمت إعادة الإعدادات للافتراضي',
      types: {
        change: 'تعديل',
        add: 'إضافة',
        remove: 'حذف',
        question: 'سؤال',
        approve: 'اعتماد',
      },
      priorities: { normal: 'عادي', high: 'عالي', low: 'منخفض' },
      settings: {
        appearanceTitle: 'اللغة والمظهر (UI / UX)',
        language: 'لغة الواجهة',
        theme: 'سمة المظهر',
        themeDark: 'داكن (Studio)',
        themeLight: 'فاتح (Paper)',
        themeEmerald: 'زمردي (Emerald)',
        sidebarSide: 'موضع الشريط والزر العائم',
        sideRight: 'يمين',
        sideLeft: 'يسار',
        highlightTitle: 'التظليل والتفاعل',
        showHighlights: 'إظهار تظليل الملاحظات داخل الصفحة',
        highlightColor: 'نمط لون التظليل',
        hlAmber: 'كهرماني',
        hlSky: 'سماوي',
        hlEmerald: 'أخضر',
        hlUnderline: 'خط سفلي فقط',
        showPill: 'إظهار زر المراجعة العائم عند التحديد',
        shortcut: 'اختصار لوحة المفاتيح السريع',
        defaultType: 'نوع الملاحظة الافتراضي',
        exportTitle: 'تصدير Markdown والمزامنة',
        autoSync: 'مزامنة تلقائية عند كل تعديل',
        reviewFileLabel: 'اسم ملف المراجعات (.md)',
        authorLabel: 'اسم المراجع (اختياري في Markdown)',
        authorPlaceholder: 'مثال: Mohammed / محمد',
        maintenanceTitle: 'إدارة الملاحظات',
        clearResolved: 'مسح الملاحظات المكتملة',
        resetDefaults: 'إعادة ضبط الإعدادات',
      },
    },
    en: {
      dir: 'ltr',
      brandAr: 'هامش',
      brandSub: 'Hamesh',
      addReview: 'Add Review',
      editReview: 'Edit Review',
      reviewType: 'Review Type',
      priority: 'Priority',
      notePlaceholder: 'Write your review note or instruction... (اكتب ملاحظتك هنا)',
      replacePlaceholder: 'Optional: exact suggested replacement text...',
      ctrlEnterHint: 'Ctrl+Enter to save',
      cancel: 'Cancel',
      saveReview: 'Save Review',
      tabPage: 'This Page',
      tabAll: 'All Pages',
      tabMd: '.md Preview',
      tabSettings: 'Settings',
      statusOpen: 'Open',
      statusResolved: 'Resolved',
      statusAll: 'All',
      searchPlaceholder: 'Filter reviews...',
      saveFileBtn: 'Save to .md File',
      downloadBtn: 'Download .md',
      copyPromptBtn: 'Copy AI Prompt + Open .md',
      copyMdBtn: 'Copy .md',
      sectionLabel: 'Section',
      suggestedLabel: 'Suggested:',
      resolve: 'Resolve',
      reopen: 'Reopen',
      edit: 'Edit',
      locate: 'Locate',
      del: 'Delete',
      emptyTitle: 'No matching reviews here yet.',
      emptyHint: 'Highlight any text on the page and click "+ Add Review" or press',
      syncServer: (f) => `Auto-synced to ${f}`,
      syncFile: (f) => `Linked directly to ${f}`,
      syncLocal: 'Select any text to review • Click "Save to .md File" to link',
      toastNeedNote: 'Please write a review note first',
      toastSavedSync: 'Saved & synced to .md',
      toastSavedLocal: 'Saved locally (click Save .md to export)',
      toastWrittenFile: (f) => `Written directly to ${f}`,
      toastWriteErr: 'Failed to write file',
      toastDownloaded: (f) => `Downloaded ${f}`,
      toastCopiedPrompt: 'Copied AI Agent Prompt + Open Reviews!',
      toastCopiedMd: 'Copied Markdown to clipboard!',
      toastOtherPage: 'Highlight is on another page or spans multiple blocks',
      toastSettingsSaved: 'Settings updated',
      toastClearedResolved: (n) => `Cleared ${n} resolved review(s)`,
      toastSettingsReset: 'Settings reset to defaults',
      types: {
        change: 'Change',
        add: 'Add',
        remove: 'Remove',
        question: 'Question',
        approve: 'Approve',
      },
      priorities: { normal: 'Normal', high: 'High', low: 'Low' },
      settings: {
        appearanceTitle: 'Language & Appearance (UI / UX)',
        language: 'Interface Language',
        theme: 'Color Theme',
        themeDark: 'Dark Studio',
        themeLight: 'Light Paper',
        themeEmerald: 'Midnight Emerald',
        sidebarSide: 'Sidebar & Dock Position',
        sideRight: 'Right',
        sideLeft: 'Left',
        highlightTitle: 'Highlights & Interaction',
        showHighlights: 'Show in-page text highlights',
        highlightColor: 'Highlight Accent Style',
        hlAmber: 'Amber',
        hlSky: 'Sky',
        hlEmerald: 'Emerald',
        hlUnderline: 'Underline',
        showPill: 'Show floating button on text selection',
        shortcut: 'Quick Review Shortcut',
        defaultType: 'Default Review Type',
        exportTitle: 'Markdown Export & Sync',
        autoSync: 'Auto-sync on every change',
        reviewFileLabel: 'Review Output File (.md)',
        authorLabel: 'Reviewer Name (optional in Markdown)',
        authorPlaceholder: 'e.g. Mohammed',
        maintenanceTitle: 'Maintenance',
        clearResolved: 'Clear Resolved Reviews',
        resetDefaults: 'Reset Settings',
      },
    },
  };

  const REVIEW_TYPE_IDS = ['change', 'add', 'remove', 'question', 'approve'];
  const PRIORITY_IDS = ['normal', 'high', 'low'];

  const DEFAULT_SETTINGS = {
    lang: 'ar', // 'ar' | 'en'
    theme: 'dark', // 'dark' | 'light' | 'emerald'
    side: 'right', // 'right' | 'left'
    highlightStyle: 'amber', // 'amber' | 'sky' | 'emerald' | 'underline'
    showHighlights: true,
    showSelectionPill: true,
    shortcut: 'Alt+R', // 'Alt+R' | 'Alt+H' | 'Shift+Alt+R'
    defaultType: 'change',
    autoSync: true,
    author: '',
    reviewFile: '',
  };

  function uid() {
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return 'HM-' + Date.now().toString(36).slice(-4).toUpperCase() + rand;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeSpace(str) {
    return String(str || '').replace(/\s+/g, ' ').trim();
  }

  function quoteBlock(text) {
    return String(text || '')
      .split(/\r?\n/)
      .map((line) => '> ' + line)
      .join('\n');
  }

  function defaultPageId() {
    const p = (location.pathname || '').split('/').filter(Boolean).pop() || 'index.html';
    return document.body?.dataset?.page || p.replace(/\.html?$/i, '') || 'page';
  }

  function detectNearestHeading(node) {
    let el = node.nodeType === 1 ? node : node.parentElement;
    while (el && el !== document.body) {
      let prev = el.previousElementSibling;
      while (prev) {
        if (/^H[1-4]$/.test(prev.tagName)) return normalizeSpace(prev.textContent);
        const nested = prev.querySelector?.('h1, h2, h3, h4');
        if (nested) return normalizeSpace(nested.textContent);
        prev = prev.previousElementSibling;
      }
      const direct = el.querySelector?.(':scope > h1, :scope > h2, :scope > h3, :scope > h4');
      if (direct) return normalizeSpace(direct.textContent);
      el = el.parentElement;
    }
    const h1 = document.querySelector('h1');
    return h1 ? normalizeSpace(h1.textContent) : document.title || 'Top of Page';
  }

  function getSelectionContext(range) {
    const quote = normalizeSpace(range.toString());
    let containerText = '';
    try {
      const container = range.commonAncestorContainer;
      const parentEl = container.nodeType === 1 ? container : container.parentElement;
      const block = parentEl?.closest?.('p, li, td, th, pre, section, article, div') || parentEl;
      containerText = normalizeSpace(block?.textContent || '');
    } catch (_) {
      containerText = quote;
    }
    const idx = containerText.indexOf(quote);
    const prefix = idx > 0 ? containerText.slice(Math.max(0, idx - 45), idx).trim() : '';
    const suffix =
      idx >= 0 ? containerText.slice(idx + quote.length, idx + quote.length + 45).trim() : '';
    return {
      quote,
      prefix,
      suffix,
      section: detectNearestHeading(range.startContainer),
    };
  }

  function matchesShortcut(e, shortcut) {
    const key = (e.key || '').toUpperCase();
    if (shortcut === 'Alt+R') return e.altKey && !e.shiftKey && !e.ctrlKey && key === 'R';
    if (shortcut === 'Alt+H') return e.altKey && !e.shiftKey && !e.ctrlKey && key === 'H';
    if (shortcut === 'Shift+Alt+R') return e.altKey && e.shiftKey && !e.ctrlKey && key === 'R';
    return false;
  }

  class HameshInstance {
    constructor(options = {}) {
      this.config = Object.assign(
        {
          project: 'default-project',
          pageId: defaultPageId(),
          pageTitle: document.title || 'Untitled Page',
          sourceFile: '',
          reviewFile: 'hamesh-reviews.md',
          syncEndpoint: '/api/hamesh/reviews',
          healthEndpoint: '/api/hamesh/health',
          accessCode: '',
          ignoreSelectors: ['.hm-root', 'aside', 'nav'],
          lang: null, // optional initial language override if user hasn't saved settings
          autoSync: true,
        },
        options
      );

      this.storageKey = STORAGE_PREFIX + this.config.project;
      this.settings = this._loadSettings();
      this.reviews = this._loadLocal();
      this.serverAvailable = false;
      this.fileHandle = null;
      this.drawerOpen = false;
      this.activeTab = 'page'; // 'page' | 'all' | 'markdown' | 'settings'
      this.statusFilter = 'open';
      this.searchQuery = '';
      this.pendingSelection = null;
      this.editingId = null;
      this._listeners = new Set();
      this._cleanupFns = [];
      this._destroyed = false;
      this._selTimer = null;
      this._toastTimer = null;

      this._mountUI();
      this._bindEvents();
      this._applySettingsToUI();
      this._renderHighlights();
      this._updateBadge();
      this._probeServer();
    }

    getState() {
      const openCount = this.reviews.filter((r) => r.status !== 'resolved').length;
      return {
        reviews: this.reviews.slice(),
        openCount,
        resolvedCount: this.reviews.length - openCount,
        isOpen: this.drawerOpen,
        settings: Object.assign({}, this.settings),
        serverAvailable: this.serverAvailable,
        fileLinked: Boolean(this.fileHandle),
        pageId: this.config.pageId,
      };
    }

    subscribe(listener) {
      if (typeof listener !== 'function') return () => {};
      this._listeners.add(listener);
      return () => {
        this._listeners.delete(listener);
      };
    }

    _emit() {
      if (this._destroyed || this._listeners.size === 0) return;
      const snapshot = this.getState();
      for (const fn of Array.from(this._listeners)) {
        try {
          fn(snapshot);
        } catch (_) {}
      }
    }

    setPage(pageContext = {}) {
      if (this._destroyed) return;
      if (typeof pageContext.pageId === 'string' && pageContext.pageId.trim()) {
        this.config.pageId = pageContext.pageId.trim();
      }
      if (typeof pageContext.pageTitle === 'string') {
        this.config.pageTitle = pageContext.pageTitle;
      }
      if (typeof pageContext.sourceFile === 'string') {
        this.config.sourceFile = pageContext.sourceFile;
      }
      this._renderHighlights();
      this._updateBadge();
      if (this.drawerOpen) this._renderDrawerBody();
      this._emit();
    }

    refreshHighlights() {
      if (this._destroyed) return;
      this._renderHighlights();
    }

    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      clearTimeout(this._selTimer);
      clearTimeout(this._toastTimer);
      for (const fn of this._cleanupFns) {
        try {
          fn();
        } catch (_) {}
      }
      this._cleanupFns = [];
      this._listeners.clear();
      this._clearHighlights();
      if (this.el && this.el.root && this.el.root.parentNode) {
        this.el.root.parentNode.removeChild(this.el.root);
      }
      if (activeInstance === this) {
        activeInstance = null;
      }
    }

    get t() {
      return I18N[this.settings.lang === 'en' ? 'en' : 'ar'];
    }

    get effectiveReviewFile() {
      return (this.settings.reviewFile || '').trim() || this.config.reviewFile || 'hamesh-reviews.md';
    }

    /* ---------------- Settings ---------------- */

    _loadSettings() {
      const base = Object.assign({}, DEFAULT_SETTINGS, {
        autoSync: this.config.autoSync !== false,
        reviewFile: this.config.reviewFile || 'hamesh-reviews.md',
      });
      if (this.config.lang === 'ar' || this.config.lang === 'en') {
        base.lang = this.config.lang;
      } else if (document.documentElement.lang?.toLowerCase().startsWith('ar')) {
        base.lang = 'ar';
      }
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) return Object.assign(base, JSON.parse(raw));
      } catch (_) {}
      return base;
    }

    _saveSettings(patch, showToast = true) {
      Object.assign(this.settings, patch);
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
      } catch (_) {}
      this._applySettingsToUI();
      this._renderHighlights();
      if (this.drawerOpen) this._renderDrawerBody();
      this._emit();
      if (showToast) this.toast(this.t.toastSettingsSaved);
    }

    _resetSettings() {
      try {
        localStorage.removeItem(SETTINGS_KEY);
      } catch (_) {}
      this.settings = this._loadSettings();
      this._applySettingsToUI();
      this._renderHighlights();
      if (this.drawerOpen) this._renderDrawerBody();
      this._emit();
      this.toast(this.t.toastSettingsReset);
    }

    _applySettingsToUI() {
      const t = this.t;
      const root = this.el.root;
      root.setAttribute('dir', t.dir);
      root.dataset.hmTheme = this.settings.theme || 'dark';
      root.dataset.hmSide = this.settings.side || 'right';
      document.documentElement.dataset.hmHl = this.settings.highlightStyle || 'amber';

      // Pill & FAB labels
      this.el.pillText.textContent = t.addReview;
      this.el.pillKbd.textContent = this.settings.shortcut || 'Alt+R';
      this.el.fabSub.textContent = t.brandSub;
      this.el.langQuickBtn.textContent = this.settings.lang === 'ar' ? 'EN' : 'عربي';

      // Drawer tabs & filters
      this.el.tabPage.textContent = t.tabPage;
      this.el.tabAll.textContent = t.tabAll;
      this.el.tabMd.textContent = t.tabMd;
      this.el.tabSettings.textContent = t.tabSettings;
      this.el.fOpen.textContent = t.statusOpen;
      this.el.fResolved.textContent = t.statusResolved;
      this.el.fAll.textContent = t.statusAll;
      this.el.search.placeholder = t.searchPlaceholder;

      // Drawer footer buttons
      this.el.btnSaveFile.textContent = t.saveFileBtn;
      this.el.btnDownload.textContent = t.downloadBtn;
      this.el.btnCopyPrompt.textContent = t.copyPromptBtn;
      this.el.btnCopyMd.textContent = t.copyMdBtn;

      // Composer static labels
      this.el.compTypeLabel.textContent = t.reviewType;
      this.el.compPrioLabel.textContent = t.priority;
      this.el.compNote.placeholder = t.notePlaceholder;
      this.el.compReplace.placeholder = t.replacePlaceholder;
      this.el.compHint.textContent = t.ctrlEnterHint;
      this.el.compCancel.textContent = t.cancel;
      this.el.compSave.textContent = t.saveReview;

      // Update chip labels
      this.el.typeChips.querySelectorAll('.hm-chip').forEach((c) => {
        const id = c.dataset.val;
        c.textContent = t.types[id] || id;
      });
      this.el.prioChips.querySelectorAll('.hm-chip').forEach((c) => {
        const id = c.dataset.prio;
        c.textContent = t.priorities[id] || id;
      });

      this._updateSyncDot();
    }

    /* ---------------- Storage & Sync ---------------- */

    _loadLocal() {
      try {
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    _saveLocal() {
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.reviews));
      } catch (_) {}
    }

    _buildRequestHeaders(extra = {}) {
      const headers = Object.assign({}, extra);
      const csrf =
        this.csrfToken ||
        document.querySelector('meta[name="hamesh-csrf"]')?.getAttribute('content') ||
        '';
      if (csrf) headers['X-Hamesh-CSRF'] = csrf;
      if (this.config.accessCode) headers['X-Hamesh-Code'] = this.config.accessCode;
      return headers;
    }

    async _probeServer() {
      if (location.protocol === 'file:' || !this.config.healthEndpoint) return;
      try {
        const res = await fetch(this.config.healthEndpoint, {
          method: 'GET',
          credentials: 'same-origin',
          headers: this._buildRequestHeaders(),
        });
        if (!res.ok) return;
        const info = await res.json();
        if (info && info.ok) {
          if (typeof info.csrfToken === 'string' && info.csrfToken) {
            this.csrfToken = info.csrfToken;
          }
          this.serverAvailable = true;
          this._updateSyncDot();
          this._emit();
          const revRes = await fetch(this.config.syncEndpoint, {
            method: 'GET',
            credentials: 'same-origin',
            headers: this._buildRequestHeaders(),
          });
          if (revRes.ok) {
            const payload = await revRes.json();
            if (Array.isArray(payload.reviews) && payload.reviews.length > 0) {
              this._mergeReviews(payload.reviews);
            } else if (this.reviews.length > 0) {
              await this._syncToServer();
            }
          }
        }
      } catch (_) {
        this.serverAvailable = false;
      }
    }

    _mergeReviews(incoming) {
      const map = new Map();
      for (const r of this.reviews) map.set(r.id, r);
      for (const r of incoming) {
        const existing = map.get(r.id);
        if (!existing || (r.updatedAt || r.createdAt) >= (existing.updatedAt || existing.createdAt)) {
          map.set(r.id, r);
        }
      }
      this.reviews = Array.from(map.values()).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      this._saveLocal();
      this._renderHighlights();
      this._updateBadge();
      if (this.drawerOpen) this._renderDrawerBody();
      this._emit();
    }

    async _syncToServer() {
      if (!this.serverAvailable || !this.config.syncEndpoint) return false;
      try {
        const res = await fetch(this.config.syncEndpoint, {
          method: 'POST',
          credentials: 'same-origin',
          headers: this._buildRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            project: this.config.project,
            reviewFile: this.effectiveReviewFile,
            reviews: this.reviews,
            markdown: this.toMarkdown(),
          }),
        });
        return res.ok;
      } catch (_) {
        return false;
      }
    }

    async _writeToLinkedFile() {
      if (!this.fileHandle) return false;
      try {
        const writable = await this.fileHandle.createWritable();
        await writable.write(this.toMarkdown());
        await writable.close();
        return true;
      } catch (_) {
        return false;
      }
    }

    async persistAll(silent = false) {
      this._saveLocal();
      this._renderHighlights();
      this._updateBadge();
      if (this.drawerOpen) this._renderDrawerBody();

      let synced = false;
      if (this.settings.autoSync && this.serverAvailable) {
        synced = await this._syncToServer();
      }
      if (this.settings.autoSync && this.fileHandle) {
        synced = (await this._writeToLinkedFile()) || synced;
      }
      this._updateSyncDot();
      this._emit();
      if (!silent) {
        this.toast(synced ? this.t.toastSavedSync : this.t.toastSavedLocal);
      }
    }

    /* ---------------- Markdown Compiler ---------------- */

    toMarkdown(opts = {}) {
      const onlyOpen = Boolean(opts.onlyOpen);
      const list = onlyOpen ? this.reviews.filter((r) => r.status !== 'resolved') : this.reviews;
      const openCount = this.reviews.filter((r) => r.status !== 'resolved').length;
      const resolvedCount = this.reviews.length - openCount;
      const now = new Date().toISOString();

      const lines = [
        '---',
        `tool: hamesh-marginmd`,
        `version: ${VERSION}`,
        `project: ${this.config.project}`,
        ...(this.settings.author ? [`reviewer: ${this.settings.author}`] : []),
        `updated_at: ${now}`,
        `open_reviews: ${openCount}`,
        `resolved_reviews: ${resolvedCount}`,
        '---',
        '',
        `# هامش — Hamesh (MarginMD) Reviews — \`${this.config.project}\``,
        '',
        '> **For AI Agent (`hamesh-marginmd` / `hamesh-reviewer`):** Apply every `[ ]` (`open`) review below to its listed **Source File** (and matching HTML page if present), then mark applied items `[x]` with `status: resolved` and a short resolution note.',
        '',
      ];

      if (list.length === 0) {
        lines.push('_No reviews recorded yet._', '');
        return lines.join('\n');
      }

      const groups = new Map();
      for (const r of list) {
        const key = r.sourceFile || r.pageUrl || r.pageTitle || 'General';
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(r);
      }

      for (const [sourceKey, items] of groups.entries()) {
        const sample = items[0];
        lines.push(`## Target: \`${sourceKey}\``);
        if (sample.pageTitle) {
          lines.push(`- **HTML Page:** ${sample.pageTitle} (\`${sample.pageId || 'page'}\`)`);
        }
        lines.push('');

        for (const r of items) {
          const check = r.status === 'resolved' ? 'x' : ' ';
          const typeLabel = (r.type || 'change').toUpperCase();
          const prio = r.priority && r.priority !== 'normal' ? ` | priority: ${r.priority}` : '';
          lines.push(`### [${check}] \`${r.id}\` — [${typeLabel}] ${r.section || 'Section'}${prio}`);
          lines.push(`- **Status:** \`${r.status || 'open'}\``);
          lines.push(`- **Created:** \`${r.createdAt}\``);
          if (r.author) lines.push(`- **Reviewer:** ${r.author}`);
          if (r.pageId) lines.push(`- **Page ID:** \`${r.pageId}\``);
          lines.push(`- **Selected Text:**`);
          lines.push(quoteBlock(r.quote));
          if (r.prefix || r.suffix) {
            lines.push(
              `- **Context Anchor:** \`...${r.prefix || ''} [[${r.quote.slice(0, 60)}]] ${r.suffix || ''}...\``
            );
          }
          lines.push(`- **Review Note:**`);
          lines.push(r.note || '_No note provided._');
          if (r.replacement && r.replacement.trim()) {
            lines.push(`- **Suggested Replacement:**`);
            lines.push('```markdown');
            lines.push(r.replacement.trim());
            lines.push('```');
          }
          lines.push('');
        }
      }

      return lines.join('\n');
    }

    toAgentPrompt() {
      const openCount = this.reviews.filter((r) => r.status !== 'resolved').length;
      return [
        `Use the hamesh-marginmd skill to apply all ${openCount} open هامش (MarginMD) reviews below to their target source files (and mirror updates in the HTML pages), then mark each applied review as resolved:`,
        '',
        this.toMarkdown({ onlyOpen: true }),
      ].join('\n');
    }

    /* ---------------- File Export / Native Save ---------------- */

    async linkOrSaveNativeFile() {
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          if (!this.fileHandle) {
            const suggested = this.effectiveReviewFile.split('/').pop();
            this.fileHandle = await window.showSaveFilePicker({
              suggestedName: suggested,
              types: [{ description: 'Markdown Review File', accept: { 'text/markdown': ['.md'] } }],
            });
          }
          const ok = await this._writeToLinkedFile();
          this._updateSyncDot();
          this._emit();
          this.toast(ok ? this.t.toastWrittenFile(this.fileHandle.name) : this.t.toastWriteErr);
          return ok;
        } catch (err) {
          if (err && err.name === 'AbortError') return false;
        }
      }
      this.downloadMarkdown();
      return true;
    }

    downloadMarkdown() {
      const md = this.toMarkdown();
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.effectiveReviewFile.split('/').pop();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.toast(this.t.toastDownloaded(a.download));
    }

    async copyMarkdown(asAgentPrompt = false) {
      const text = asAgentPrompt ? this.toAgentPrompt() : this.toMarkdown();
      try {
        await navigator.clipboard.writeText(text);
        this.toast(asAgentPrompt ? this.t.toastCopiedPrompt : this.t.toastCopiedMd);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        this.toast(asAgentPrompt ? this.t.toastCopiedPrompt : this.t.toastCopiedMd);
      }
    }

    /* ---------------- CRUD ---------------- */

    async addReview({ quote, prefix, suffix, section, type, priority, note, replacement }) {
      const now = new Date().toISOString();
      const item = {
        id: uid(),
        project: this.config.project,
        pageId: this.config.pageId,
        pageTitle: this.config.pageTitle,
        pageUrl: location.pathname.split('/').pop() || location.href,
        sourceFile: this.config.sourceFile,
        section: section || 'Section',
        quote: normalizeSpace(quote),
        prefix: prefix || '',
        suffix: suffix || '',
        type: type || this.settings.defaultType || 'change',
        priority: priority || 'normal',
        note: String(note || '').trim(),
        replacement: String(replacement || '').trim(),
        author: (this.settings.author || '').trim(),
        status: 'open',
        createdAt: now,
        updatedAt: now,
      };
      this.reviews.unshift(item);
      await this.persistAll();
      return item;
    }

    async updateReview(id, patch) {
      const target = this.reviews.find((r) => r.id === id);
      if (!target) return null;
      Object.assign(target, patch, { updatedAt: new Date().toISOString() });
      await this.persistAll();
      return target;
    }

    async deleteReview(id) {
      this.reviews = this.reviews.filter((r) => r.id !== id);
      await this.persistAll();
    }

    async clearResolved() {
      const before = this.reviews.length;
      this.reviews = this.reviews.filter((r) => r.status !== 'resolved');
      const removed = before - this.reviews.length;
      await this.persistAll(true);
      this.toast(this.t.toastClearedResolved(removed));
    }

    async toggleResolve(id) {
      const target = this.reviews.find((r) => r.id === id);
      if (!target) return;
      target.status = target.status === 'resolved' ? 'open' : 'resolved';
      target.updatedAt = new Date().toISOString();
      await this.persistAll();
    }

    /* ---------------- In-Page Highlighting ---------------- */

    _clearHighlights() {
      document.querySelectorAll('mark.hm-mark').forEach((mark) => {
        const parent = mark.parentNode;
        if (!parent) return;
        while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
        parent.removeChild(mark);
        parent.normalize();
      });
    }

    _isIgnoredNode(node) {
      const el = node.nodeType === 1 ? node : node.parentElement;
      if (!el) return true;
      if (el.closest('.hm-root, script, style, textarea, input, select, button')) return true;
      for (const sel of this.config.ignoreSelectors || []) {
        if (sel && el.closest(sel)) return true;
      }
      return false;
    }

    _highlightQuote(review) {
      const needle = review.quote;
      if (!needle || needle.length < 2) return;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (this._isIgnoredNode(node)) continue;
        const val = node.nodeValue || '';
        const idx = val.indexOf(needle);
        if (idx === -1) continue;
        try {
          const range = document.createRange();
          range.setStart(node, idx);
          range.setEnd(node, idx + needle.length);
          const mark = document.createElement('mark');
          mark.className = 'hm-mark';
          mark.dataset.hmId = review.id;
          mark.dataset.hmType = review.type || 'change';
          mark.dataset.hmStatus = review.status || 'open';
          mark.title = `[هامش ${review.id}] ${review.note}`;
          range.surroundContents(mark);
          return;
        } catch (_) {}
      }
    }

    _renderHighlights() {
      this._clearHighlights();
      if (!this.settings.showHighlights) return;
      const pageReviews = this.reviews.filter((r) => r.pageId === this.config.pageId);
      for (const r of pageReviews) {
        this._highlightQuote(r);
      }
    }

    jumpToReview(id) {
      const mark = document.querySelector(`mark.hm-mark[data-hm-id="${CSS.escape(id)}"]`);
      if (!mark) {
        this.toast(this.t.toastOtherPage);
        return;
      }
      mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      mark.classList.add('hm-mark-active');
      setTimeout(() => mark.classList.remove('hm-mark-active'), 1800);
    }

    /* ---------------- DOM Mounting & Events ---------------- */

    _mountUI() {
      const root = document.createElement('div');
      root.className = 'hm-root';
      root.innerHTML = `
        <button type="button" class="hm-sel-pill" style="display:none" aria-label="Add Hamesh Margin Review">
          <span class="hm-dot"></span>
          <span class="hm-ar">هامش</span>
          <span id="hm-pill-text">Add Review</span>
          <kbd id="hm-pill-kbd">Alt+R</kbd>
        </button>

        <div class="hm-composer" style="display:none" role="dialog" aria-label="Hamesh Review Composer">
          <div class="hm-composer-head">
            <div class="hm-composer-title">
              <span class="hm-ar" style="color:var(--hm-brand);font-size:15px">هامش</span>
              <span id="hm-comp-heading">Add Margin Review</span>
            </div>
            <button type="button" class="hm-icon-btn" data-hm-close-composer title="Close">&times;</button>
          </div>
          <div class="hm-quote-box" id="hm-comp-quote" dir="auto"></div>
          <div class="hm-meta-line">
            <span id="hm-comp-section"></span>
            <span id="hm-comp-source" class="hm-mono" style="font-size:10.5px"></span>
          </div>
          <div>
            <div id="hm-comp-type-label" style="font-size:11px;color:var(--hm-text-muted);margin-bottom:5px;font-weight:700">Review Type</div>
            <div class="hm-chips" id="hm-type-chips">
              ${REVIEW_TYPE_IDS.map((id, i) => `<button type="button" class="hm-chip ${i === 0 ? 'hm-active' : ''}" data-val="${id}">${id}</button>`).join('')}
            </div>
          </div>
          <div>
            <div id="hm-comp-prio-label" style="font-size:11px;color:var(--hm-text-muted);margin-bottom:5px;font-weight:700">Priority</div>
            <div class="hm-chips" id="hm-prio-chips">
              ${PRIORITY_IDS.map((p, i) => `<button type="button" class="hm-chip ${i === 0 ? 'hm-active' : ''}" data-prio="${p}">${p}</button>`).join('')}
            </div>
          </div>
          <textarea id="hm-comp-note" class="hm-textarea" rows="3" dir="auto"></textarea>
          <textarea id="hm-comp-replace" class="hm-textarea" rows="2" dir="auto"></textarea>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span id="hm-comp-hint" style="font-size:11px;color:var(--hm-text-muted)">Ctrl+Enter</span>
            <div style="display:flex;gap:7px">
              <button type="button" class="hm-btn" id="hm-comp-cancel" data-hm-close-composer>Cancel</button>
              <button type="button" class="hm-btn hm-btn-primary" id="hm-comp-save">Save</button>
            </div>
          </div>
        </div>

        <button type="button" class="hm-fab" id="hm-fab" title="Open هامش — Hamesh (MarginMD)">
          <span class="hm-sync-dot" id="hm-sync-dot"></span>
          <span class="hm-ar" style="font-size:14.5px;color:var(--hm-brand)">هامش</span>
          <span id="hm-fab-sub">Hamesh</span>
          <span class="hm-fab-badge" id="hm-fab-count">0</span>
        </button>

        <div class="hm-backdrop" id="hm-backdrop"></div>
        <aside class="hm-drawer" id="hm-drawer" aria-label="Hamesh Reviews Sidebar">
          <div class="hm-drawer-head">
            <div>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="hm-ar" style="font-size:18px;font-weight:800;color:var(--hm-brand)">هامش</span>
                <span style="font-weight:800;font-size:14.5px">Hamesh (MarginMD)</span>
              </div>
              <div id="hm-sync-label" style="font-size:11px;color:var(--hm-text-muted);margin-top:2px"></div>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <button type="button" class="hm-btn hm-btn-sm" id="hm-lang-quick" title="Switch Arabic / English">EN</button>
              <button type="button" class="hm-icon-btn" id="hm-drawer-close" title="Close">&times;</button>
            </div>
          </div>

          <div class="hm-drawer-tabs">
            <button type="button" class="hm-tab hm-active" id="hm-tab-page" data-hm-tab="page">This Page</button>
            <button type="button" class="hm-tab" id="hm-tab-all" data-hm-tab="all">All Pages</button>
            <button type="button" class="hm-tab" id="hm-tab-md" data-hm-tab="markdown">.md</button>
            <button type="button" class="hm-tab" id="hm-tab-settings" data-hm-tab="settings">Settings</button>
          </div>

          <div class="hm-drawer-toolbar" id="hm-toolbar">
            <button type="button" class="hm-chip hm-active" id="hm-f-open" data-hm-status="open">Open</button>
            <button type="button" class="hm-chip" id="hm-f-resolved" data-hm-status="resolved">Resolved</button>
            <button type="button" class="hm-chip" id="hm-f-all" data-hm-status="all">All</button>
            <input type="text" id="hm-search" class="hm-input" style="flex:1;min-width:120px;padding:5px 9px;font-size:12px" />
          </div>

          <div class="hm-drawer-body" id="hm-drawer-body"></div>

          <div class="hm-drawer-foot" id="hm-drawer-foot">
            <div class="hm-foot-row">
              <button type="button" class="hm-btn hm-btn-primary" style="flex:1" id="hm-btn-save-file"></button>
              <button type="button" class="hm-btn" id="hm-btn-download"></button>
            </div>
            <div class="hm-foot-row">
              <button type="button" class="hm-btn" style="flex:1" id="hm-btn-copy-prompt"></button>
              <button type="button" class="hm-btn" id="hm-btn-copy-md"></button>
            </div>
          </div>
        </aside>

        <div class="hm-toast" id="hm-toast"></div>
      `;

      document.body.appendChild(root);
      this.el = {
        root,
        pill: root.querySelector('.hm-sel-pill'),
        pillText: root.querySelector('#hm-pill-text'),
        pillKbd: root.querySelector('#hm-pill-kbd'),
        composer: root.querySelector('.hm-composer'),
        compHeading: root.querySelector('#hm-comp-heading'),
        compQuote: root.querySelector('#hm-comp-quote'),
        compSection: root.querySelector('#hm-comp-section'),
        compSource: root.querySelector('#hm-comp-source'),
        compTypeLabel: root.querySelector('#hm-comp-type-label'),
        compPrioLabel: root.querySelector('#hm-comp-prio-label'),
        compNote: root.querySelector('#hm-comp-note'),
        compReplace: root.querySelector('#hm-comp-replace'),
        compHint: root.querySelector('#hm-comp-hint'),
        compCancel: root.querySelector('#hm-comp-cancel'),
        compSave: root.querySelector('#hm-comp-save'),
        typeChips: root.querySelector('#hm-type-chips'),
        prioChips: root.querySelector('#hm-prio-chips'),
        fab: root.querySelector('#hm-fab'),
        fabSub: root.querySelector('#hm-fab-sub'),
        fabCount: root.querySelector('#hm-fab-count'),
        syncDot: root.querySelector('#hm-sync-dot'),
        syncLabel: root.querySelector('#hm-sync-label'),
        langQuickBtn: root.querySelector('#hm-lang-quick'),
        backdrop: root.querySelector('#hm-backdrop'),
        drawer: root.querySelector('#hm-drawer'),
        drawerClose: root.querySelector('#hm-drawer-close'),
        drawerBody: root.querySelector('#hm-drawer-body'),
        drawerFoot: root.querySelector('#hm-drawer-foot'),
        toolbar: root.querySelector('#hm-toolbar'),
        tabPage: root.querySelector('#hm-tab-page'),
        tabAll: root.querySelector('#hm-tab-all'),
        tabMd: root.querySelector('#hm-tab-md'),
        tabSettings: root.querySelector('#hm-tab-settings'),
        fOpen: root.querySelector('#hm-f-open'),
        fResolved: root.querySelector('#hm-f-resolved'),
        fAll: root.querySelector('#hm-f-all'),
        search: root.querySelector('#hm-search'),
        btnSaveFile: root.querySelector('#hm-btn-save-file'),
        btnDownload: root.querySelector('#hm-btn-download'),
        btnCopyPrompt: root.querySelector('#hm-btn-copy-prompt'),
        btnCopyMd: root.querySelector('#hm-btn-copy-md'),
        toast: root.querySelector('#hm-toast'),
      };
    }

    _isTouchDevice() {
      return Boolean(
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0
      );
    }

    _addDocListener(type, handler, options) {
      document.addEventListener(type, handler, options);
      this._cleanupFns.push(() => document.removeEventListener(type, handler, options));
    }

    _bindEvents() {
      const onSelectionChange = (delay = 10) => {
        clearTimeout(this._selTimer);
        this._selTimer = setTimeout(() => {
          if (!this._destroyed) this._handleSelection();
        }, delay);
      };
      this._addDocListener('mouseup', (e) => {
        if (e.target.closest?.('.hm-root')) return;
        onSelectionChange(10);
      });
      this._addDocListener('touchend', (e) => {
        if (e.target.closest?.('.hm-root')) return;
        onSelectionChange(140);
      }, { passive: true });
      this._addDocListener('selectionchange', () => {
        if (
          this.el.composer.style.display !== 'none' ||
          this.el.backdrop.classList.contains('hm-open')
        ) {
          return;
        }
        onSelectionChange(this._isTouchDevice() ? 160 : 40);
      });
      this._addDocListener('keyup', (e) => {
        if (e.target.closest?.('.hm-root')) return;
        if (matchesShortcut(e, this.settings.shortcut)) {
          this._handleSelection(true);
          if (this.pendingSelection) {
            e.preventDefault();
            this._openComposer(this.pendingSelection);
          }
          return;
        }
        onSelectionChange(10);
      });

      this._addDocListener('click', (e) => {
        const mark = e.target.closest?.('mark.hm-mark');
        if (mark) {
          this._switchTab('page');
          this.openDrawer();
          return;
        }
        if (!e.target.closest?.('.hm-root') && !window.getSelection()?.toString().trim()) {
          this._hidePill();
        }
      });

      const openFromPill = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.pendingSelection) this._openComposer(this.pendingSelection);
      };
      this.el.pill.addEventListener('mousedown', (e) => e.preventDefault());
      this.el.pill.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      this.el.pill.addEventListener('click', openFromPill);
      this.el.pill.addEventListener('touchend', openFromPill, { passive: false });

      this.el.langQuickBtn.addEventListener('click', () => {
        this._saveSettings({ lang: this.settings.lang === 'ar' ? 'en' : 'ar' }, false);
      });

      this.el.typeChips.addEventListener('click', (e) => {
        const btn = e.target.closest('.hm-chip');
        if (!btn) return;
        this.el.typeChips.querySelectorAll('.hm-chip').forEach((c) => c.classList.remove('hm-active'));
        btn.classList.add('hm-active');
      });

      this.el.prioChips.addEventListener('click', (e) => {
        const btn = e.target.closest('.hm-chip');
        if (!btn) return;
        this.el.prioChips.querySelectorAll('.hm-chip').forEach((c) => c.classList.remove('hm-active'));
        btn.classList.add('hm-active');
      });

      this.el.root.querySelectorAll('[data-hm-close-composer]').forEach((btn) => {
        btn.addEventListener('click', () => this._closeComposer());
      });

      const submitComposer = async () => {
        const note = this.el.compNote.value.trim();
        if (!note) {
          this.toast(this.t.toastNeedNote);
          this.el.compNote.focus();
          return;
        }
        const type = this.el.typeChips.querySelector('.hm-active')?.dataset.val || this.settings.defaultType;
        const priority = this.el.prioChips.querySelector('.hm-active')?.dataset.prio || 'normal';
        const replacement = this.el.compReplace.value.trim();

        if (this.editingId) {
          await this.updateReview(this.editingId, { type, priority, note, replacement });
        } else if (this.pendingSelection) {
          await this.addReview({ ...this.pendingSelection, type, priority, note, replacement });
        }
        this._closeComposer();
        window.getSelection()?.removeAllRanges();
      };

      this.el.compSave.addEventListener('click', submitComposer);
      this.el.composer.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          submitComposer();
        } else if (e.key === 'Escape') {
          this._closeComposer();
        }
      });

      this.el.fab.addEventListener('click', () => this.openDrawer());
      this.el.backdrop.addEventListener('click', () => this.closeDrawer());
      this.el.drawerClose.addEventListener('click', () => this.closeDrawer());

      this.el.root.querySelectorAll('[data-hm-tab]').forEach((btn) => {
        btn.addEventListener('click', () => this._switchTab(btn.dataset.hmTab));
      });

      this.el.toolbar.querySelectorAll('[data-hm-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.statusFilter = btn.dataset.hmStatus;
          this.el.toolbar.querySelectorAll('[data-hm-status]').forEach((b) => b.classList.remove('hm-active'));
          btn.classList.add('hm-active');
          this._renderDrawerBody();
        });
      });

      this.el.search.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this._renderDrawerBody();
      });

      this.el.btnSaveFile.addEventListener('click', () => this.linkOrSaveNativeFile());
      this.el.btnDownload.addEventListener('click', () => this.downloadMarkdown());
      this.el.btnCopyPrompt.addEventListener('click', () => this.copyMarkdown(true));
      this.el.btnCopyMd.addEventListener('click', () => this.copyMarkdown(false));
    }

    _switchTab(tab) {
      this.activeTab = tab;
      this.el.root.querySelectorAll('[data-hm-tab]').forEach((t) => {
        t.classList.toggle('hm-active', t.dataset.hmTab === tab);
      });
      this.el.toolbar.style.display = tab === 'page' || tab === 'all' ? 'flex' : 'none';
      this.el.drawerFoot.style.display = tab === 'settings' ? 'none' : 'flex';
      this._renderDrawerBody();
    }

    _handleSelection(forceCapture = false) {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        this._hidePill();
        return;
      }
      const range = sel.getRangeAt(0);
      if (this._isIgnoredNode(range.startContainer) || this._isIgnoredNode(range.endContainer)) {
        this._hidePill();
        return;
      }
      const ctx = getSelectionContext(range);
      if (!ctx.quote || ctx.quote.length < 2) {
        this._hidePill();
        return;
      }
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        this._hidePill();
        return;
      }

      this.pendingSelection = { ...ctx, rect };
      if (!forceCapture && !this.settings.showSelectionPill) {
        this._hidePill();
        return;
      }
      if (this._isTouchDevice() || window.innerWidth <= 640) {
        // Dock pill above safe area on iOS/Android so it never collides with native Copy/Share bar
        this.el.pill.classList.add('hm-pill-mobile');
        this.el.pill.style.left = '';
        this.el.pill.style.top = '';
      } else {
        this.el.pill.classList.remove('hm-pill-mobile');
        const x = Math.min(Math.max(rect.left + rect.width / 2, 105), window.innerWidth - 105);
        const y = Math.max(rect.top - 10, 48);
        this.el.pill.style.left = x + 'px';
        this.el.pill.style.top = y + 'px';
      }
      this.el.pill.style.display = 'inline-flex';
    }

    _hidePill() {
      this.el.pill.style.display = 'none';
    }

    _openComposer(data, existingReview = null) {
      this._hidePill();
      const t = this.t;
      this.editingId = existingReview ? existingReview.id : null;
      this.el.compHeading.textContent = existingReview
        ? `${t.editReview} (${existingReview.id})`
        : t.addReview;
      this.el.compQuote.textContent = `"${data.quote}"`;
      this.el.compSection.textContent = `${t.sectionLabel}: ${data.section || '—'}`;
      this.el.compSource.textContent = data.sourceFile || this.config.sourceFile || this.config.pageId;
      this.el.compNote.value = existingReview ? existingReview.note : '';
      this.el.compReplace.value = existingReview ? existingReview.replacement || '' : '';

      const activeType = existingReview ? existingReview.type : this.settings.defaultType || 'change';
      const activePrio = existingReview ? existingReview.priority || 'normal' : 'normal';
      this.el.typeChips.querySelectorAll('.hm-chip').forEach((c) => {
        c.classList.toggle('hm-active', c.dataset.val === activeType);
      });
      this.el.prioChips.querySelectorAll('.hm-chip').forEach((c) => {
        c.classList.toggle('hm-active', c.dataset.prio === activePrio);
      });

      const w = Math.min(430, window.innerWidth - 24);
      const left = Math.round((window.innerWidth - w) / 2);
      const top = Math.max(24, Math.min(window.innerHeight - 455, (data.rect?.bottom || 120) + 12));
      this.el.composer.style.left = left + 'px';
      this.el.composer.style.top = top + 'px';
      this.el.composer.style.display = 'flex';
      setTimeout(() => this.el.compNote.focus(), 20);
    }

    _closeComposer() {
      this.el.composer.style.display = 'none';
      this.editingId = null;
      this.pendingSelection = null;
    }

    openDrawer() {
      this.drawerOpen = true;
      this.el.backdrop.classList.add('hm-open');
      this.el.drawer.classList.add('hm-open');
      this._renderDrawerBody();
      this._emit();
    }

    closeDrawer() {
      this.drawerOpen = false;
      this.el.backdrop.classList.remove('hm-open');
      this.el.drawer.classList.remove('hm-open');
      this._emit();
    }

    _updateBadge() {
      const openCount = this.reviews.filter((r) => r.status !== 'resolved').length;
      this.el.fabCount.textContent = String(openCount);
    }

    _updateSyncDot() {
      const t = this.t;
      this.el.syncDot.classList.remove('hm-synced', 'hm-file');
      if (this.serverAvailable) {
        this.el.syncDot.classList.add('hm-synced');
        this.el.syncLabel.textContent = t.syncServer(this.effectiveReviewFile);
      } else if (this.fileHandle) {
        this.el.syncDot.classList.add('hm-file');
        this.el.syncLabel.textContent = t.syncFile(this.fileHandle.name);
      } else {
        this.el.syncLabel.textContent = t.syncLocal;
      }
    }

    /* ---------------- Settings Panel Renderer ---------------- */

    _renderSettingsPanel() {
      const s = this.t.settings;
      const cur = this.settings;
      const chip = (group, val, label, active) =>
        `<button type="button" class="hm-chip ${active ? 'hm-active' : ''}" data-hm-opt="${group}" data-hm-val="${val}">${label}</button>`;
      const toggle = (key, checked) =>
        `<button type="button" class="hm-switch" role="switch" aria-checked="${checked ? 'true' : 'false'}" data-hm-bool="${key}"></button>`;

      return `
        <div class="hm-setting-group">
          <div class="hm-setting-title">${s.appearanceTitle}</div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:5px">${s.language}</div>
            <div class="hm-chips">
              ${chip('lang', 'ar', 'العربية (RTL)', cur.lang === 'ar')}
              ${chip('lang', 'en', 'English (LTR)', cur.lang === 'en')}
            </div>
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:5px">${s.theme}</div>
            <div class="hm-chips">
              ${chip('theme', 'dark', s.themeDark, cur.theme === 'dark')}
              ${chip('theme', 'light', s.themeLight, cur.theme === 'light')}
              ${chip('theme', 'emerald', s.themeEmerald, cur.theme === 'emerald')}
            </div>
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:5px">${s.sidebarSide}</div>
            <div class="hm-chips">
              ${chip('side', 'right', s.sideRight, cur.side === 'right')}
              ${chip('side', 'left', s.sideLeft, cur.side === 'left')}
            </div>
          </div>
        </div>

        <div class="hm-setting-group">
          <div class="hm-setting-title">${s.highlightTitle}</div>
          <div class="hm-setting-row">
            <span>${s.showHighlights}</span>
            ${toggle('showHighlights', cur.showHighlights)}
          </div>
          <div class="hm-setting-row">
            <span>${s.showPill}</span>
            ${toggle('showSelectionPill', cur.showSelectionPill)}
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:5px">${s.highlightColor}</div>
            <div class="hm-chips">
              ${chip('highlightStyle', 'amber', s.hlAmber, cur.highlightStyle === 'amber')}
              ${chip('highlightStyle', 'sky', s.hlSky, cur.highlightStyle === 'sky')}
              ${chip('highlightStyle', 'emerald', s.hlEmerald, cur.highlightStyle === 'emerald')}
              ${chip('highlightStyle', 'underline', s.hlUnderline, cur.highlightStyle === 'underline')}
            </div>
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:5px">${s.shortcut}</div>
            <div class="hm-chips">
              ${chip('shortcut', 'Alt+R', 'Alt+R', cur.shortcut === 'Alt+R')}
              ${chip('shortcut', 'Alt+H', 'Alt+H', cur.shortcut === 'Alt+H')}
              ${chip('shortcut', 'Shift+Alt+R', 'Shift+Alt+R', cur.shortcut === 'Shift+Alt+R')}
            </div>
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:5px">${s.defaultType}</div>
            <div class="hm-chips">
              ${REVIEW_TYPE_IDS.map((id) => chip('defaultType', id, this.t.types[id], cur.defaultType === id)).join('')}
            </div>
          </div>
        </div>

        <div class="hm-setting-group">
          <div class="hm-setting-title">${s.exportTitle}</div>
          <div class="hm-setting-row">
            <span>${s.autoSync}</span>
            ${toggle('autoSync', cur.autoSync)}
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:4px">${s.reviewFileLabel}</div>
            <input type="text" class="hm-input hm-mono" dir="ltr" id="hm-set-file" value="${escapeHtml(this.effectiveReviewFile)}" />
          </div>
          <div>
            <div class="hm-setting-desc" style="margin-bottom:4px">${s.authorLabel}</div>
            <input type="text" class="hm-input" dir="auto" id="hm-set-author" placeholder="${escapeHtml(s.authorPlaceholder)}" value="${escapeHtml(cur.author || '')}" />
          </div>
        </div>

        <div class="hm-setting-group">
          <div class="hm-setting-title">${s.maintenanceTitle}</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="hm-btn hm-btn-sm" id="hm-set-clear-res">${s.clearResolved}</button>
            <button type="button" class="hm-btn hm-btn-sm hm-btn-danger" id="hm-set-reset">${s.resetDefaults}</button>
          </div>
        </div>
      `;
    }

    _bindSettingsEvents() {
      const body = this.el.drawerBody;
      body.querySelectorAll('[data-hm-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this._saveSettings({ [btn.dataset.hmOpt]: btn.dataset.hmVal });
        });
      });
      body.querySelectorAll('[data-hm-bool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.hmBool;
          this._saveSettings({ [key]: !this.settings[key] });
        });
      });
      const fileInput = body.querySelector('#hm-set-file');
      if (fileInput) {
        fileInput.addEventListener('change', (e) => {
          this._saveSettings({ reviewFile: e.target.value.trim() || this.config.reviewFile });
        });
      }
      const authorInput = body.querySelector('#hm-set-author');
      if (authorInput) {
        authorInput.addEventListener('change', (e) => {
          this._saveSettings({ author: e.target.value.trim() });
        });
      }
      body.querySelector('#hm-set-clear-res')?.addEventListener('click', () => this.clearResolved());
      body.querySelector('#hm-set-reset')?.addEventListener('click', () => this._resetSettings());
    }

    _renderDrawerBody() {
      const body = this.el.drawerBody;
      const t = this.t;

      if (this.activeTab === 'settings') {
        body.innerHTML = this._renderSettingsPanel();
        this._bindSettingsEvents();
        return;
      }

      if (this.activeTab === 'markdown') {
        body.innerHTML = `<pre class="hm-md-preview">${escapeHtml(this.toMarkdown())}</pre>`;
        return;
      }

      let items = this.reviews.slice();
      if (this.activeTab === 'page') {
        items = items.filter((r) => r.pageId === this.config.pageId);
      }
      if (this.statusFilter !== 'all') {
        items = items.filter((r) => (r.status || 'open') === this.statusFilter);
      }
      if (this.searchQuery) {
        items = items.filter(
          (r) =>
            (r.quote || '').toLowerCase().includes(this.searchQuery) ||
            (r.note || '').toLowerCase().includes(this.searchQuery) ||
            (r.section || '').toLowerCase().includes(this.searchQuery) ||
            (r.sourceFile || '').toLowerCase().includes(this.searchQuery)
        );
      }

      if (items.length === 0) {
        body.innerHTML = `
          <div class="hm-empty">
            <div class="hm-ar" style="font-size:22px;color:var(--hm-brand);font-weight:800;margin-bottom:6px">هامش</div>
            <div>${t.emptyTitle}</div>
            <div style="font-size:12px;margin-top:6px">${t.emptyHint} <code class="hm-mono">${escapeHtml(this.settings.shortcut)}</code></div>
          </div>
        `;
        return;
      }

      body.innerHTML = items
        .map((r) => {
          const isResolved = r.status === 'resolved';
          const typeText = t.types[r.type || 'change'] || r.type;
          const prioText = t.priorities[r.priority || 'normal'] || r.priority;
          return `
            <div class="hm-card ${isResolved ? 'hm-resolved' : ''}" data-hm-card="${escapeHtml(r.id)}">
              <div class="hm-card-top">
                <div style="display:flex;align-items:center;gap:6px">
                  <span class="hm-tag hm-tag-${escapeHtml(r.type || 'change')}">${escapeHtml(typeText)}</span>
                  ${
                    r.priority && r.priority !== 'normal'
                      ? `<span class="hm-tag" style="background:rgba(148,163,184,0.16);color:var(--hm-text)">${escapeHtml(prioText)}</span>`
                      : ''
                  }
                </div>
                <span class="hm-mono" style="color:var(--hm-text-muted)">${escapeHtml(r.id)}</span>
              </div>
              <div class="hm-card-quote" data-hm-jump="${escapeHtml(r.id)}" dir="auto">"${escapeHtml(r.quote)}"</div>
              <div class="hm-card-note" dir="auto">${escapeHtml(r.note)}</div>
              ${
                r.replacement
                  ? `<div class="hm-card-replace" dir="auto"><strong>${t.suggestedLabel}</strong> ${escapeHtml(r.replacement)}</div>`
                  : ''
              }
              <div class="hm-card-meta">
                <span>${escapeHtml(r.section || '—')}</span>
                ${r.sourceFile ? `<span class="hm-mono">${escapeHtml(r.sourceFile)}</span>` : ''}
              </div>
              <div class="hm-card-actions">
                <button type="button" class="hm-btn hm-btn-sm" data-hm-toggle="${escapeHtml(r.id)}">${isResolved ? t.reopen : t.resolve}</button>
                <button type="button" class="hm-btn hm-btn-sm" data-hm-edit="${escapeHtml(r.id)}">${t.edit}</button>
                ${
                  r.pageId === this.config.pageId
                    ? `<button type="button" class="hm-btn hm-btn-sm" data-hm-jump="${escapeHtml(r.id)}">${t.locate}</button>`
                    : ''
                }
                <button type="button" class="hm-btn hm-btn-sm hm-btn-danger" data-hm-del="${escapeHtml(r.id)}">${t.del}</button>
              </div>
            </div>
          `;
        })
        .join('');

      body.querySelectorAll('[data-hm-jump]').forEach((el) => {
        el.addEventListener('click', () => this.jumpToReview(el.dataset.hmJump));
      });
      body.querySelectorAll('[data-hm-toggle]').forEach((el) => {
        el.addEventListener('click', () => this.toggleResolve(el.dataset.hmToggle));
      });
      body.querySelectorAll('[data-hm-edit]').forEach((el) => {
        el.addEventListener('click', () => {
          const rev = this.reviews.find((x) => x.id === el.dataset.hmEdit);
          if (rev) this._openComposer(rev, rev);
        });
      });
      body.querySelectorAll('[data-hm-del]').forEach((el) => {
        el.addEventListener('click', () => this.deleteReview(el.dataset.hmDel));
      });
    }

    toast(message) {
      this.el.toast.textContent = message;
      this.el.toast.classList.add('hm-show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        this.el.toast.classList.remove('hm-show');
      }, 2400);
    }
  }

  /* ---------------- Public SDK Surface ---------------- */

  let activeInstance = null;

  const Hamesh = {
    version: VERSION,
    init(options = {}) {
      if (typeof document === 'undefined') return null;
      if (activeInstance && !activeInstance._destroyed) return activeInstance;
      activeInstance = new HameshInstance(options);
      return activeInstance;
    },
    destroy() {
      if (activeInstance) {
        activeInstance.destroy();
        activeInstance = null;
      }
    },
    get instance() {
      return activeInstance;
    },
    setLanguage(lang) {
      activeInstance?._saveSettings({ lang: lang === 'en' ? 'en' : 'ar' }, false);
    },
    setPage(pageContext) {
      activeInstance?.setPage(pageContext);
    },
    refreshHighlights() {
      activeInstance?.refreshHighlights();
    },
    subscribe(listener) {
      return activeInstance ? activeInstance.subscribe(listener) : () => {};
    },
    toMarkdown(opts) {
      return activeInstance ? activeInstance.toMarkdown(opts) : '';
    },
    open() {
      activeInstance?.openDrawer();
    },
    close() {
      activeInstance?.closeDrawer();
    },
  };

  function autoInitIfConfigured() {
    if (typeof document === 'undefined') return;
    const script = document.querySelector('script[data-hamesh-auto]');
    if (!script || activeInstance) return;
    Hamesh.init({
      project: script.dataset.project || 'default-project',
      pageId: script.dataset.pageId || defaultPageId(),
      pageTitle: script.dataset.pageTitle || document.title,
      sourceFile: script.dataset.sourceFile || '',
      reviewFile: script.dataset.reviewFile || 'hamesh-reviews.md',
      lang: script.dataset.lang || null,
      syncEndpoint: script.dataset.syncEndpoint || '/api/hamesh/reviews',
      healthEndpoint: script.dataset.healthEndpoint || '/api/hamesh/health',
      accessCode: script.dataset.accessCode || '',
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoInitIfConfigured);
    } else {
      autoInitIfConfigured();
    }
  }

  global.Hamesh = Hamesh;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Hamesh;
  }
})(typeof window !== 'undefined' ? window : globalThis);

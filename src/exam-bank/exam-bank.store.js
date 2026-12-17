/**
 * ExamBankStore — Focused Pub/Sub state container + URLSearchParams sync.
 * Single-page mode: shows all matching exams on one page while supporting all filters.
 */
(function (globalScope) {
  'use strict';

  function createStore(options) {
    const opts = options && typeof options === 'object' ? options : {};
    const api = opts.examsAPI || globalScope.ExamsAPI;
    const searchStr =
      typeof opts.initialSearch === 'string'
        ? opts.initialSearch
        : typeof window !== 'undefined'
        ? window.location.search
        : '';
    const syncUrlEnabled = opts.syncUrl !== false && typeof window !== 'undefined';

    const params = new URLSearchParams(searchStr);

    let state = {
      level: api ? api.normalizeLevel(params.get('cap') || params.get('level')) : 'all',
      category: api ? api.normalizeCategory(params.get('loai') || params.get('category')) : 'all',
      query: (params.get('q') || '').trim()
    };

    const listeners = new Set();

    function syncUrl() {
      if (!syncUrlEnabled) return;
      try {
        const nextUrl = new URL(window.location.href);
        if (state.level === 'all') nextUrl.searchParams.delete('cap');
        else nextUrl.searchParams.set('cap', state.level);

        if (state.category === 'all') nextUrl.searchParams.delete('loai');
        else nextUrl.searchParams.set('loai', state.category);

        if (!state.query.trim()) nextUrl.searchParams.delete('q');
        else nextUrl.searchParams.set('q', state.query.trim());

        nextUrl.searchParams.delete('page');
        nextUrl.searchParams.delete('size');

        window.history.replaceState({}, '', nextUrl.toString());
      } catch (_err) {
        // Safe fallback under strict file:// security origins
      }
    }

    function notify(meta) {
      syncUrl();
      const snapshot = Object.freeze({ ...state });
      listeners.forEach((fn) => fn(snapshot, meta || {}));
    }

    return Object.freeze({
      getState() {
        return Object.freeze({ ...state });
      },

      hasActiveFilters() {
        return state.level !== 'all' || state.category !== 'all' || state.query.trim() !== '';
      },

      setFilter(patch) {
        if (!patch || typeof patch !== 'object') return;
        const next = { ...state };
        if (patch.level !== undefined) {
          next.level = api ? api.normalizeLevel(patch.level) : String(patch.level);
        }
        if (patch.category !== undefined) {
          next.category = api ? api.normalizeCategory(patch.category) : String(patch.category);
        }
        if (patch.query !== undefined) {
          next.query = String(patch.query);
        }
        state = next;
        notify({ reason: 'filter' });
      },

      reset() {
        state = {
          level: 'all',
          category: 'all',
          query: ''
        };
        notify({ reason: 'reset' });
      },

      subscribe(listener) {
        if (typeof listener !== 'function') return () => {};
        listeners.add(listener);
        return () => listeners.delete(listener);
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createStore };
  } else {
    globalScope.ExamBank = globalScope.ExamBank || {};
    globalScope.ExamBank.createStore = createStore;
  }
})(typeof window !== 'undefined' ? window : globalThis);

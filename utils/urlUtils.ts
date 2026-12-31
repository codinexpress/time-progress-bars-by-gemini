/**
 * Retrieves a specific query parameter from the current browser URL.
 */
export const getUrlParam = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
};

/**
 * Updates a single query parameter without reloading the page.
 */
export const setUrlParam = (key: string, value: string | null) => {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (value) {
    url.searchParams.set(key, value);
  } else {
    url.searchParams.delete(key);
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState({}, '', next);
  }
};

/**
 * Navigates to a canonical path + query string using History API.
 * Uses pushState for intentional navigation (tabs, opening details) and replaceState for state tweaks.
 */
export const syncBrowserUrl = (pathname: string, search: string, push = false) => {
  if (typeof window === 'undefined') return;
  const next = `${pathname}${search}`;
  const current = `${window.location.pathname}${window.location.search}`;
  if (next === current) return;
  if (push) {
    window.history.pushState({}, '', next);
  } else {
    window.history.replaceState({}, '', next);
  }
};

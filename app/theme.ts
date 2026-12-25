import { useSyncExternalStore } from 'react';

const root = document.documentElement;
const watch = (cb: () => void) => { const o = new MutationObserver(cb); o.observe(root, { attributeFilter: ['data-theme'] }); return () => o.disconnect(); };
/** the editor's look; the film never changes with it */
export const useTheme = () => useSyncExternalStore(watch, () => root.dataset.theme as 'light' | 'dark');
export const setTheme = (name: 'light' | 'dark') => { root.dataset.theme = name; localStorage.setItem('theme', name); };

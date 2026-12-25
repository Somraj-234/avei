import { D as DialConfig, S as ShortcutConfig, B as DialStorePanelOptions, a as DialValue, z as TransitionMode, P as PanelConfig, n as Preset, g as ControlMeta } from './types-3vhz4mYr.js';

type Listener = () => void;
type ActionListener = (action: string) => void;
declare class DialStoreClass {
    /** All panel state, by id. */
    private records;
    /** Registered panels in registration order, which is the order shortcuts resolve in. */
    private registered;
    /** Persisting panels in the order they began to, which is the order another tab's write reaches them in. */
    private persisting;
    /** State of panels unregistered in the current task, in release order, held out of
     * sight until a re-registration takes it back or the microtask drops it. */
    private released;
    private nextPanelOrder;
    private listeners;
    private actionListeners;
    private globalListeners;
    private panelOpenListeners;
    private panelMoveListeners;
    private panelsSnapshot;
    private standardPanelsSnapshot;
    private timelinePanelsSnapshot;
    private storage;
    registerPanel(id: string, name: string, config: DialConfig, shortcuts?: Record<string, ShortcutConfig>, options?: DialStorePanelOptions): void;
    /** Updates a registered panel. An unregistered id stays unregistered: a late
     * update must not bring back a panel nothing is left to release. */
    updatePanel(id: string, name: string, config: DialConfig, shortcuts?: Record<string, ShortcutConfig>, options?: DialStorePanelOptions): void;
    unregisterPanel(id: string): void;
    /**
     * Takes an unretained panel's record out of the store at once, as a real unmount
     * needs, but only frees it after the current task's synchronous work, so a hot
     * update keeps an id-less panel's tuning. React tears effects down and runs them
     * again with the same id (Fast Refresh, StrictMode), which takes the record back by
     * id. Solid, Svelte and Vue unmount every old instance and then mount new ones with
     * new generated ids, so their adapters pass `adoptByName`: such a registration with
     * no state of its own adopts the first panel released with the same option, name and
     * kind whose controls look like the same declaration (one's paths contain the
     * other's, shared paths keep their control type, and at least one is shared), so an
     * edit that adds or removes a control keeps the rest. Several like-named panels pair
     * up in release order. A different component of the same name (a route swap, an
     * `{#if}`/`{:else}`) declares other controls and starts fresh; React, plain JS and
     * Lit never adopt by name, since their ids survive a hot update or the page reloads.
     * Unmount and remount happen in one synchronous run, and a microtask is the
     * shortest window that spans it: a remount in a later task starts fresh, while one
     * in the same run that adopts (a Svelte `{#key}`, a list item replaced by one with
     * the same controls) carries the state over. A React `key` change gets a new id and
     * starts fresh.
     */
    private release;
    private restoreReleased;
    /** A panel's state was adopted under a new id (see `release`), so what is keyed by its id elsewhere can follow. */
    subscribePanelMoves(listener: (from: string, to: string) => void): () => void;
    /** Undefined delegates the initial state to DialRoot.defaultOpen. */
    getPanelOpen(panelId: string): boolean | undefined;
    isPanelOpen(panelId: string): boolean;
    togglePanelOpen(panelId: string): void;
    /** Applies a host component's own default; no-op once the panel has state. */
    initPanelOpen(panelId: string, open: boolean): void;
    /** Observe open requests so a containing toolkit can reveal its requested panel. */
    subscribePanelOpen(listener: (panelId: string, open: boolean) => void): () => void;
    setPanelOpen(panelId: string, open: boolean): void;
    updateValue(panelId: string, path: string, value: DialValue): void;
    updateValues(panelId: string, updates: Record<string, DialValue>): void;
    private writeValue;
    resetValues(panelId: string): void;
    getSpringMode(panelId: string, path: string): 'simple' | 'advanced';
    getTransitionMode(panelId: string, path: string): TransitionMode;
    getValue(panelId: string, path: string): DialValue | undefined;
    getValues(panelId: string): Record<string, DialValue>;
    getPanels(kind?: 'panel' | 'timeline'): PanelConfig[];
    getPanel(id: string): PanelConfig | undefined;
    subscribe(panelId: string, listener: Listener): () => void;
    subscribeGlobal(listener: Listener): () => void;
    subscribeActions(panelId: string, listener: ActionListener): () => void;
    triggerAction(panelId: string, path: string): void;
    saveNewPreset(panelId: string): string;
    /** Edits made on the selected version go with the new one; the selected version keeps what it held. */
    savePreset(panelId: string, name: string): string;
    loadPreset(panelId: string, presetId: string): void;
    deletePreset(panelId: string, presetId: string): void;
    /** Rename a saved version. A null presetId renames the base version. */
    renamePreset(panelId: string, presetId: string | null, name: string): void;
    /** Where a panel's saved versions persist, if they do. */
    getPresetStorage(panelId: string): {
        key: string;
        storage: 'localStorage' | 'sessionStorage';
    } | null;
    /** Display name of the base version (the values before any saved preset). */
    getBaseName(panelId: string): string;
    getPresets(panelId: string): Preset[];
    getActivePresetId(panelId: string): string | null;
    clearActivePreset(panelId: string): void;
    /** Whether the visible values differ from what the selected version holds. */
    hasEdits(panelId: string): boolean;
    /** The values the panel's config declares, as last registered (or as marked by `markApplied`). Read-only. */
    getDefaults(panelId: string): Readonly<Record<string, DialValue>> | undefined;
    /** Whether the panel was declared with an `id` option, which then names its call site in source. */
    hasExplicitId(panelId: string): boolean;
    /**
     * Values were written into the panel's source. They become its defaults and the
     * selected version's values, so the panel reads as clean for them and the hot
     * update that follows finds every version already reconciled (its previous
     * default is the new one). Other versions keep what they hold, to switch back
     * to and apply again.
     */
    markApplied(panelId: string, written: Record<string, DialValue>, version?: string | null): void;
    /** Make the current edits part of the selected version. Leaving a version does this too. */
    keepEdits(panelId: string): void;
    /** `modifier` is whatever is held; only a shortcut declaring exactly it matches. */
    resolveShortcutTarget(key: string, modifier?: string): {
        panelId: string;
        path: string;
        control: ControlMeta;
    } | null;
    resolveScrollOnlyTargets(): Array<{
        panelId: string;
        path: string;
        control: ControlMeta;
        shortcut: ShortcutConfig;
    }>;
    /** The record for an id, made empty when the store has none. */
    private record;
    /** Registered panels with their controls, in registration order. */
    private sources;
    /** What the selected version holds. Edits stay in `panel.values` until the version is left,
     * so saving them as a new version leaves this one as it was. */
    private selectedVersionValues;
    private writeEditsToVersion;
    /** Publish a change: every mutation of panel, preset, or version state ends here,
     * because subscribers learn about all of them from a new snapshot object. */
    private commit;
    private uniqueVersionName;
    /** Reports whether the panel moved to a different storage slot. Leaving `persist`
     * out of the options keeps the current setting; passing it as undefined or false
     * removes it, which is how a host drops the option. */
    private configureRetention;
    private loadPersisted;
    private persistPanel;
    /** Another tab saved this panel: show its state rather than overwrite it on our next write. */
    private handleStorageEvent;
    private adoptPersisted;
    private notify;
    private notifyGlobal;
}
declare const DialStore: DialStoreClass;

export { DialStore as D };

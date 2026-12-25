import { x as TransitionConfig, v as SpringConfig, g as ControlMeta, a as DialValue, S as ShortcutConfig, n as Preset, k as ImageOption, i as DialPadConfig, j as DialPadValue, l as PathConfig, E as EasingConfig } from './types-3vhz4mYr.js';

interface Mounted<P> {
    /** Cheap and idempotent: call it on every framework render. */
    update(props: P): void;
    /** Cancels every animation, timer, observer, listener and gesture, then removes the DOM. */
    destroy(): void;
}

/**
 * @deprecated Ignored: panels always show the version gallery. `'menu'` was removed
 * in 2.3; the type stays so code that passes `versions` keeps building.
 */
type DialVersions = 'menu' | 'thumbnails';
interface VersionGalleryProps {
    panelId: string;
    theme?: 'light' | 'dark' | 'system';
}
declare function mountVersionGallery(host: HTMLElement, initial: VersionGalleryProps): Mounted<VersionGalleryProps> & {
    element: HTMLElement;
};

type DialTheme = 'light' | 'dark' | 'system';

type DialPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
type DialMode = 'popover' | 'inline';
interface DialRootOptions {
    /** Where the root goes. Popover roots default to `document.body`; an inline root fills this element. */
    target?: HTMLElement;
    position?: DialPosition;
    defaultOpen?: boolean;
    mode?: DialMode;
    theme?: DialTheme;
    /** Plain HTML has no build-mode detection; enabled by default. */
    productionEnabled?: boolean;
    /** @deprecated Ignored: panels always show the version gallery. */
    versions?: DialVersions;
    /** The declaring call named by Save changes and Copy prompt. Framework wrappers pass their own, e.g. `useDialKit`. */
    hookName?: string;
    onOpenChange?: (open: boolean) => void;
}
/**
 * The panel: every registered DialKit panel in one draggable, collapsible card.
 * `update` changes any option in place; a key left out keeps its value and a key
 * set to undefined returns to its default.
 */
declare function createDialRoot(initial?: DialRootOptions): {
    element: HTMLDivElement;
    /** Changes options in place: the panel keeps its DOM, its dragged position and its open state. */
    update(next?: DialRootOptions): void;
    destroy(): void;
};
declare const DialRoot: typeof createDialRoot;

interface SpringVisualizationProps {
    spring: SpringConfig;
    isSimpleMode: boolean;
}
declare function mountSpringVisualization(host: HTMLElement, initial: SpringVisualizationProps): Mounted<SpringVisualizationProps>;
interface TransitionControlProps {
    /** @deprecated Unused: the editor's mode is read from `value`. */
    panelId?: string;
    /** @deprecated Unused: the editor's mode is read from `value`. */
    path?: string;
    label: string;
    value: TransitionConfig;
    onChange: (value: TransitionConfig) => void;
    /** Hide duration sliders when something else owns the duration (e.g. a timeline clip bar). */
    hideDuration?: boolean;
    /** Route duration edits through an external owner while keeping this control's layout. */
    durationControl?: {
        value: number;
        onChange: (value: number) => void;
        min?: number;
        max?: number;
        step?: number;
    };
}
/**
 * A curve editor: easing, a spring set by time, or a spring set by physics.
 * Which of the three is showing is read from the value alone, so switching type
 * is writing that type's value, and the editor never disagrees with what it is
 * handed. `springOnly` leaves out easing.
 */
declare function mountTransitionControl(host: HTMLElement, initial: TransitionControlProps, springOnly?: boolean): Mounted<TransitionControlProps>;
interface SpringControlProps {
    /** @deprecated Unused: the editor's mode is read from `spring`. */
    panelId?: string;
    /** @deprecated Unused: the editor's mode is read from `spring`. */
    path?: string;
    label: string;
    spring: SpringConfig;
    onChange: (value: SpringConfig) => void;
}
declare function mountSpringControl(host: HTMLElement, props: SpringControlProps): Mounted<SpringControlProps>;

interface ControlRendererProps {
    panelId: string;
    controls: ControlMeta[];
    values: Record<string, DialValue>;
    transitionDuration?: TransitionControlProps['durationControl'];
}
/**
 * Renders a control tree. A value change reaches only the control it belongs to;
 * a change of structure keeps every control that is still there, with its DOM,
 * focus, folder state and gesture.
 */
declare function mountControlRenderer(host: HTMLElement, initial: ControlRendererProps): Mounted<ControlRendererProps>;

interface SliderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    shortcut?: ShortcutConfig;
    shortcutActive?: boolean;
}
declare function mountSlider(host: HTMLElement, initial: SliderProps): Mounted<SliderProps>;

interface SegmentedControlProps<T extends string = string> {
    options: {
        value: T;
        label: string;
    }[];
    value: T;
    onChange: (value: T) => void;
}
declare function mountSegmentedControl<T extends string>(host: HTMLElement, initial: SegmentedControlProps<T>): Mounted<SegmentedControlProps<T>>;
interface ToggleProps {
    label: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    shortcut?: ShortcutConfig;
    shortcutActive?: boolean;
}
declare function mountToggle(host: HTMLElement, initial: ToggleProps): Mounted<ToggleProps>;

interface TextControlProps {
    label: string;
    value: string;
    placeholder?: string;
    onChange: (value: string) => void;
}
declare function mountTextControl(host: HTMLElement, initial: TextControlProps): Mounted<TextControlProps>;

interface ButtonGroupProps {
    buttons: {
        label: string;
        onClick: () => void;
    }[];
}
/** Buttons always stack vertically (see `.dialkit-button-group`). */
declare function mountButtonGroup(host: HTMLElement, initial: ButtonGroupProps): Mounted<ButtonGroupProps>;

type SelectOption = string | {
    value: string;
    label: string;
};
interface SelectControlProps {
    label: string;
    value: string;
    options: SelectOption[];
    onChange: (value: string) => void;
}
declare function mountSelectControl(host: HTMLElement, initial: SelectControlProps): Mounted<SelectControlProps>;
interface PresetManagerProps {
    panelId: string;
    presets: Preset[];
    activePresetId: string | null;
    onAdd?: () => void;
}
declare function mountPresetManager(host: HTMLElement, initial: PresetManagerProps): Mounted<PresetManagerProps>;

type ColorControlProps = {
    label: string;
    value: string;
    allowGradient?: boolean;
    onChange: (value: string) => void;
};
/** The same field, tracks and format controls edit a solid fill or the selected stop. */
declare function mountColorControl(host: HTMLElement, initial: ColorControlProps, presentation?: 'popover' | 'inline'): {
    update(next: ColorControlProps): void;
    destroy(): void;
};

type ImageControlProps = {
    label: string;
    value: string;
    options?: ImageOption[];
    onChange: (value: string) => void;
};
/** Shared picker so selection, uploads, focus, and positioning match in every framework. */
declare function mountImageControl(host: HTMLElement, initial: ImageControlProps, presentation?: 'popover' | 'inline'): {
    update(next: ImageControlProps): void;
    destroy(): void;
};

type DialPadProps = Omit<DialPadConfig, 'type'> & {
    label: string;
    value: DialPadValue;
    onChange: (value: DialPadValue) => void;
};
/** Shared pointer, keyboard, and numeric editing behavior for all four frameworks. */
declare function mountDialPad(host: HTMLElement, initial: DialPadProps): {
    update(next: DialPadProps): void;
    destroy(): void;
};

interface PathControlProps {
    label: string;
    spec: PathConfig;
    value: string;
    onChange: (value: string) => void;
}
declare function mountPathControl(host: HTMLElement, initial: PathControlProps): Mounted<PathControlProps>;

type BezierPoints = EasingConfig['ease'];
declare const easingPresets: Record<string, BezierPoints>;

interface EasingVisualizationProps {
    easing: EasingConfig;
    /** Enables pointer and keyboard editing of the two control points. */
    onChange?: (ease: BezierPoints) => void;
}
/** One interaction and fitting implementation for React, Solid, Vue, and Svelte. */
declare function mountEasingVisualization(host: HTMLElement, initial: EasingVisualizationProps): {
    update(next: EasingVisualizationProps): void;
    destroy(): void;
};

export { mountSpringControl as A, type ButtonGroupProps as B, type ColorControlProps as C, type DialPosition as D, type EasingVisualizationProps as E, mountSpringVisualization as F, mountTextControl as G, mountToggle as H, type ImageControlProps as I, mountTransitionControl as J, mountVersionGallery as K, createDialRoot as L, type Mounted as M, easingPresets as N, type PathControlProps as P, type SelectControlProps as S, type TextControlProps as T, type VersionGalleryProps as V, type DialMode as a, type DialTheme as b, type DialVersions as c, type ControlRendererProps as d, type DialPadProps as e, type PresetManagerProps as f, type SliderProps as g, type SpringControlProps as h, type SpringVisualizationProps as i, type ToggleProps as j, type TransitionControlProps as k, mountColorControl as l, mountButtonGroup as m, mountControlRenderer as n, mountDialPad as o, DialRoot as p, type DialRootOptions as q, mountEasingVisualization as r, mountImageControl as s, mountPathControl as t, mountPresetManager as u, mountSegmentedControl as v, type SegmentedControlProps as w, mountSelectControl as x, type SelectOption as y, mountSlider as z };

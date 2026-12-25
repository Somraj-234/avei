type RangeValue = [number, number];
type VectorValue = RangeValue | [number, number, number] | [number, number, number, number];
type RangeConfig = {
    type: 'range';
    default?: RangeValue;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
};
type AngleConfig = {
    type: 'angle';
    default?: number;
    step?: number;
};
type SeedConfig = {
    type: 'seed';
    default?: number;
    min?: number;
    max?: number;
};
type StepperConfig = {
    type: 'stepper';
    default?: number;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
};
/** Normalized position, with a playback duration in seconds. */
type ProgressConfig = {
    type: 'progress';
    default?: number;
    duration?: number;
    loop?: boolean;
};
type VectorConfig = {
    type: 'vector';
    default: VectorValue;
    labels?: string[];
    min?: number | number[];
    max?: number | number[];
    step?: number | number[];
    unit?: string | string[];
    /** Show a proportional link toggle. Omit to keep axes independent. */
    linked?: boolean;
};
declare const anchors: readonly ["top left", "top", "top right", "left", "center", "right", "bottom left", "bottom", "bottom right"];
type AnchorValue = typeof anchors[number];
type AnchorConfig = {
    type: 'anchor';
    default?: AnchorValue;
};
/** The graph samples read() locally. No samples are written to the panel store. */
type MonitorConfig = {
    type: 'monitor';
    read: () => number;
    min?: number;
    max?: number;
    unit?: string;
    /** Sample interval in milliseconds. */
    interval?: number;
    decimals?: number;
};
type NumericConfig = RangeConfig | AngleConfig | StepperConfig | SeedConfig | ProgressConfig;
type ValueControlConfig = NumericConfig | VectorConfig | AnchorConfig;
type ControlSpec = ValueControlConfig | MonitorConfig;
type NumericTuple<T extends VectorValue> = {
    [K in keyof T]: number;
};
type ValueOfControl<C> = C extends RangeConfig ? RangeValue : C extends VectorConfig ? NumericTuple<C['default']> : C extends AnchorConfig ? AnchorValue : number;

/** The same [default, min, max, step?] notation used by sliders. */
type DialPadAxis = [number, number, number, number?];
type DialPadValue = {
    x: number;
    y: number;
};
type DialPadConfig = {
    type: 'pad';
    /** Defaults to [0, -1, 1, 0.01]. */
    x?: DialPadAxis;
    /** Positive Y points upward. Defaults to [0, -1, 1, 0.01]. */
    y?: DialPadAxis;
    labels?: {
        x?: string;
        y?: string;
    };
};

/** An open SVG path consisting of one absolute move and one or more cubic segments. */
type PathValue = string;
type PathConfig = {
    type: 'path';
    default?: PathValue;
    /** CSS selector of a positioned HTML container for editing directly on the artwork. */
    canvas?: string;
    /** Dimensions of the editor's coordinate system, independent of its display size. */
    width?: number;
    height?: number;
};

type SpringConfig = {
    type: 'spring';
    stiffness?: number;
    damping?: number;
    mass?: number;
    visualDuration?: number;
    bounce?: number;
};
type EasingConfig = {
    type: 'easing';
    duration: number;
    ease: [number, number, number, number];
};
type TransitionConfig = SpringConfig | EasingConfig;
type TransitionMode = 'easing' | 'simple' | 'advanced';
type ActionConfig = {
    type: 'action';
    label?: string;
};
type SelectConfig = {
    type: 'select';
    options: (string | {
        value: string;
        label: string;
    })[];
    default?: string;
};
type ColorConfig = {
    type: 'color';
    default?: string;
    /** Set to false for properties such as text color that only accept solid colors. */
    allowGradient?: boolean;
};
/** @deprecated Use a CSS gradient string or a color config. Both render the color picker. */
type GradientConfig = {
    type: 'gradient';
    default?: string;
};
type ImageOption = string | {
    value: string;
    label: string;
};
type ImageConfig = {
    type: 'image';
    /** Image URLs, optionally paired with display labels. */
    options?: ImageOption[];
    /** Defaults to the first option, or an empty string for upload-only controls. */
    default?: string;
};
type TextConfig = {
    type: 'text';
    default?: string;
    placeholder?: string;
};
type BaseValue = number | boolean | string | SpringConfig | EasingConfig | ActionConfig | SelectConfig | ColorConfig | GradientConfig | ImageConfig | TextConfig | PathConfig | DialPadConfig | DialPadValue;
type DialValue = BaseValue | VectorValue | ValueControlConfig;
type DialConfig = {
    [key: string]: BaseValue | ControlSpec | [number, number, number, number?] | DialConfig;
};
type ResolvedValues<T extends DialConfig> = {
    [K in keyof T as K extends '_collapsed' ? never : T[K] extends MonitorConfig ? never : K]: T[K] extends ValueControlConfig ? ValueOfControl<T[K]> : T[K] extends [number, number, number, number?] ? number : T[K] extends SpringConfig ? TransitionConfig : T[K] extends EasingConfig ? TransitionConfig : T[K] extends SelectConfig ? string : T[K] extends ColorConfig | GradientConfig | ImageConfig ? string : T[K] extends TextConfig | PathConfig ? string : T[K] extends DialPadConfig ? DialPadValue : T[K] extends DialConfig ? ResolvedValues<T[K]> : T[K];
};
type DialKitValueUpdates<T extends DialConfig> = {
    [K in keyof T as K extends '_collapsed' ? never : T[K] extends MonitorConfig ? never : K]?: T[K] extends ValueControlConfig ? ValueOfControl<T[K]> : T[K] extends [number, number, number, number?] ? number : T[K] extends SpringConfig | EasingConfig ? TransitionConfig : T[K] extends ActionConfig ? never : T[K] extends SelectConfig | ColorConfig | GradientConfig | ImageConfig | TextConfig | PathConfig ? string : T[K] extends DialPadConfig ? DialPadValue : T[K] extends DialConfig ? DialKitValueUpdates<T[K]> : T[K];
};
type ShortcutMode = 'fine' | 'normal' | 'coarse';
type ShortcutInteraction = 'scroll' | 'drag' | 'move' | 'scroll-only';
type ShortcutConfig = {
    key?: string;
    modifier?: 'alt' | 'shift' | 'meta';
    mode?: ShortcutMode;
    interaction?: ShortcutInteraction;
};
type ControlMeta = {
    type: 'slider' | 'toggle' | 'transition' | 'folder' | 'action' | 'select' | 'color' | 'image' | 'text' | 'path' | 'pad' | ControlSpec['type'];
    path: string;
    label: string;
    min?: number;
    max?: number;
    step?: number;
    children?: ControlMeta[];
    defaultOpen?: boolean;
    options?: (string | {
        value: string;
        label: string;
    })[];
    placeholder?: string;
    pad?: DialPadConfig;
    pathConfig?: PathConfig;
    allowGradient?: boolean;
    spec?: ControlSpec;
    shortcut?: ShortcutConfig;
};
type PanelConfig = {
    id: string;
    name: string;
    controls: ControlMeta[];
    values: Record<string, DialValue>;
    shortcuts: Record<string, ShortcutConfig>;
    kind?: 'timeline';
};
type Preset = {
    id: string;
    name: string;
    values: Record<string, DialValue>;
};
type DialKitPersistOptions = boolean | {
    key?: string;
    storage?: 'localStorage' | 'sessionStorage';
    presets?: boolean;
};
type DialStorePanelOptions = {
    defaultCollapsed?: boolean;
    retainOnUnmount?: boolean;
    persist?: DialKitPersistOptions;
    kind?: 'timeline';
    /** The id DialKit 2.1 generated for a panel without one. What 2.1 saved under it moves to the panel's key. */
    legacyId?: string;
    /**
     * For adapters whose hot updates remount a panel under a new generated id (Solid,
     * Svelte, Vue): a fresh unretained registration may take the state of a like-named
     * panel released in the same task, when that one opted in too and declares the same
     * controls (see `release` in the store).
     */
    adoptByName?: boolean;
    /** @internal Monitors read the latest committed callbacks even when the data shape hasn't changed. */
    currentConfig?: () => DialConfig;
};

export type { ActionConfig as A, DialStorePanelOptions as B, ColorConfig as C, DialConfig as D, EasingConfig as E, GradientConfig as G, ImageConfig as I, MonitorConfig as M, PanelConfig as P, ResolvedValues as R, ShortcutConfig as S, TextConfig as T, VectorConfig as V, DialValue as a, DialKitValueUpdates as b, DialKitPersistOptions as c, AnchorConfig as d, AnchorValue as e, AngleConfig as f, ControlMeta as g, DialPadAxis as h, DialPadConfig as i, DialPadValue as j, ImageOption as k, PathConfig as l, PathValue as m, Preset as n, ProgressConfig as o, RangeConfig as p, RangeValue as q, SeedConfig as r, SelectConfig as s, ShortcutInteraction as t, ShortcutMode as u, SpringConfig as v, StepperConfig as w, TransitionConfig as x, VectorValue as y, TransitionMode as z };

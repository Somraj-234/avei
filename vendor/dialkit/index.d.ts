import { D as DialConfig, R as ResolvedValues, a as DialValue, b as DialKitValueUpdates, c as DialKitPersistOptions, S as ShortcutConfig } from './types-3vhz4mYr.js';
export { A as ActionConfig, d as AnchorConfig, e as AnchorValue, f as AngleConfig, C as ColorConfig, g as ControlMeta, h as DialPadAxis, i as DialPadConfig, j as DialPadValue, E as EasingConfig, G as GradientConfig, I as ImageConfig, k as ImageOption, M as MonitorConfig, P as PanelConfig, l as PathConfig, m as PathValue, n as Preset, o as ProgressConfig, p as RangeConfig, q as RangeValue, r as SeedConfig, s as SelectConfig, t as ShortcutInteraction, u as ShortcutMode, v as SpringConfig, w as StepperConfig, T as TextConfig, x as TransitionConfig, V as VectorConfig, y as VectorValue } from './types-3vhz4mYr.js';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { D as DialPosition, a as DialMode, b as DialTheme, c as DialVersions, B as ButtonGroupProps, C as ColorControlProps, d as ControlRendererProps, e as DialPadProps, E as EasingVisualizationProps, I as ImageControlProps, P as PathControlProps, f as PresetManagerProps, S as SelectControlProps, g as SliderProps, h as SpringControlProps$1, i as SpringVisualizationProps, T as TextControlProps, j as ToggleProps, k as TransitionControlProps$1, V as VersionGalleryProps } from './easing-control-DxKZQ7el.js';
export { D as DialStore } from './store-BlzQGPmX.js';
import { D as DialTimelineOptions, T as TimelineConfig, a as DialTimelineValues } from './adapter-B5YuUcoL.js';
export { b as TimelineClipConfig, c as TimelineClipCss, d as TimelineClipLoop, e as TimelineClipMeta, f as TimelineClipTrackMeta, g as TimelineClipValues, h as TimelineGroupConfig, i as TimelineGroupValues, j as TimelineMeta, k as TimelinePropConfig, l as TimelinePropStepConfig, m as TimelineStepConfig, n as TimelineStepValues, o as TimelineStore, p as TimelineTransport, q as formatClock } from './adapter-B5YuUcoL.js';
import * as react from 'react';
import { ReactNode } from 'react';

interface UseDialOptions {
    id?: string;
    defaultCollapsed?: boolean;
    persist?: DialKitPersistOptions;
    onAction?: (action: string) => void;
    shortcuts?: Record<string, ShortcutConfig>;
}
interface DialKitController<T extends DialConfig> {
    values: ResolvedValues<T>;
    setValue: (path: string, value: DialValue) => void;
    setValues: (values: DialKitValueUpdates<T>) => void;
    resetValues: () => void;
    setOpen: (open: boolean) => void;
    getOpen: () => boolean | undefined;
    getValues: () => ResolvedValues<T>;
}
declare function useDialKit<T extends DialConfig>(name: string, config: T, options?: UseDialOptions): ResolvedValues<T>;
declare function useDialKitController<T extends DialConfig>(name: string, config: T, options?: UseDialOptions): DialKitController<T>;

interface DialRootProps {
    position?: DialPosition;
    defaultOpen?: boolean;
    mode?: DialMode;
    theme?: DialTheme;
    productionEnabled?: boolean;
    /** @deprecated Ignored: panels always show the version gallery. */
    versions?: DialVersions;
    onOpenChange?: (open: boolean) => void;
}
/**
 * The plain panel root. A popover root lives under `document.body` and renders
 * nothing here. An inline root sits where this component does, as a child of
 * the same parent, so `.sidebar > .dialkit-root` styles it as it always has.
 * Every prop applies in place, so the panel keeps its open state and dragged position.
 */
declare function DialRoot({ productionEnabled, ...props }: DialRootProps): react_jsx_runtime.JSX.Element | null;

type UseDialTimelineOptions = DialTimelineOptions;
declare function useDialTimeline<T extends TimelineConfig>(name: string, config: T, options?: UseDialTimelineOptions): DialTimelineValues<T>;

interface DialTimelineProps {
    theme?: DialTheme;
    /** Initial dock visibility. Expansion is controlled separately by defaultOpen. */
    defaultVisible?: boolean;
    /** Controlled dock visibility. */
    visible?: boolean;
    onVisibilityChange?: (visible: boolean) => void;
    defaultOpen?: boolean;
    productionEnabled?: boolean;
}
/** The plain timeline dock. It lives under `document.body` and renders nothing here. */
declare const DialTimeline: react.NamedExoticComponent<DialTimelineProps>;

/** The plain editors read their mode from the value; React has always asked for the panel and path. */
type Addressed<P> = P & {
    panelId: string;
    path: string;
};
type SpringControlProps = Addressed<SpringControlProps$1>;
type TransitionControlProps = Addressed<TransitionControlProps$1>;
declare function Slider(props: SliderProps): react_jsx_runtime.JSX.Element;
declare function Toggle(props: ToggleProps): react_jsx_runtime.JSX.Element;
declare function TextControl(props: TextControlProps): react_jsx_runtime.JSX.Element;
declare function SelectControl(props: SelectControlProps): react_jsx_runtime.JSX.Element;
declare function ColorControl(props: ColorControlProps): react_jsx_runtime.JSX.Element;
declare function ImageControl(props: ImageControlProps): react_jsx_runtime.JSX.Element;
declare function DialPad(props: DialPadProps): react_jsx_runtime.JSX.Element;
declare function PathControl(props: PathControlProps): react_jsx_runtime.JSX.Element;
declare function ButtonGroup(props: ButtonGroupProps): react_jsx_runtime.JSX.Element;
declare function SpringControl(props: SpringControlProps): react_jsx_runtime.JSX.Element;
declare function SpringVisualization(props: SpringVisualizationProps): react_jsx_runtime.JSX.Element;
declare function TransitionControl(props: TransitionControlProps): react_jsx_runtime.JSX.Element;
declare function EasingVisualization(props: EasingVisualizationProps): react_jsx_runtime.JSX.Element;
declare function PresetManager(props: PresetManagerProps): react_jsx_runtime.JSX.Element;
declare function VersionGallery(props: VersionGalleryProps): react_jsx_runtime.JSX.Element;
/** Renders a ControlMeta tree with the standard DialKit controls. */
declare function ControlRenderer(props: ControlRendererProps): react_jsx_runtime.JSX.Element;

interface FolderProps {
    title: string;
    children: ReactNode;
    defaultOpen?: boolean;
    open?: boolean;
    isRoot?: boolean;
    inline?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    toolbar?: ReactNode;
    /** @deprecated Ignored: a root folder sizes itself to its content. */
    panelHeightOffset?: number;
}
/**
 * The plain folder, with the React children and toolbar portalled into it.
 * A group or section is the element rendered here, so folders side by side are
 * siblings and share dividers; the root panel sits inside it.
 */
declare function Folder({ title, children, open, defaultOpen, isRoot, inline, onOpenChange, toolbar }: FolderProps): react_jsx_runtime.JSX.Element;

export { ButtonGroup, ColorControl, ControlRenderer, DialConfig, type DialKitController, DialKitPersistOptions, DialKitValueUpdates, DialMode, DialPad, DialPadProps, DialPosition, DialRoot, DialTheme, DialTimeline, type DialTimelineProps, DialTimelineValues, DialValue, DialVersions, EasingVisualization, Folder, ImageControl, PathControl, PathControlProps, PresetManager, ResolvedValues, SelectControl, ShortcutConfig, Slider, SpringControl, SpringVisualization, TextControl, TimelineConfig, Toggle, TransitionControl, type UseDialOptions, type UseDialTimelineOptions, VersionGallery, useDialKit, useDialKitController, useDialTimeline };

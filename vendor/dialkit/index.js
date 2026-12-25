"use client";import "./chunk-OIIUJBWG.js";
import {
  createDialRoot,
  createDialTimelineRoot,
  mountButtonGroup,
  mountColorControl,
  mountControlRenderer,
  mountDialPad,
  mountEasingVisualization,
  mountFolder,
  mountImageControl,
  mountPathControl,
  mountPresetManager,
  mountSelectControl,
  mountSlider,
  mountSpringControl,
  mountSpringVisualization,
  mountTextControl,
  mountToggle,
  mountTransitionControl,
  mountVersionGallery
} from "./chunk-SEIGLYL4.js";
import {
  TimelineStore,
  createTimelineBinding,
  formatClock,
  isDevDefault
} from "./chunk-COJ3FTPZ.js";
import {
  DialStore,
  createPanelBinding
} from "./chunk-QAZGWQHD.js";

// src/hooks/useDialKit.ts
import { useMemo as useMemo2, useSyncExternalStore } from "react";

// src/hooks/useDialStorePanel.ts
import { useEffect, useId, useMemo } from "react";
function useDialStorePanel(name, config, options = {}) {
  const instanceId = useId();
  const id = options.id ?? `dialkit-${instanceId}`;
  const retainOnUnmount = options.id !== void 0;
  const { kind } = options;
  const binding = useMemo(
    () => createPanelBinding({
      id,
      retainOnUnmount,
      name,
      config,
      kind,
      // 2.1's generated id, so data it saved for a panel without an id still loads.
      legacyId: (current) => `${current}-${instanceId}`
    }),
    // The binding hears of every later name, config and option through stage().
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, retainOnUnmount, kind, instanceId]
  );
  binding.stage({
    name,
    config,
    options: {
      defaultCollapsed: options.defaultCollapsed,
      persist: options.persist,
      shortcuts: options.shortcuts,
      onAction: options.onAction
    }
  });
  useEffect(() => {
    binding.connect();
    return () => binding.disconnect();
  }, [binding]);
  useEffect(() => {
    binding.update();
  });
  return binding;
}

// src/hooks/useDialKit.ts
function useDialKit(name, config, options) {
  return useDialKitController(name, config, options).values;
}
function useDialKitController(name, config, options) {
  const binding = useDialStorePanel(name, config, {
    id: options?.id,
    persist: options?.persist,
    defaultCollapsed: options?.defaultCollapsed,
    shortcuts: options?.shortcuts,
    onAction: options?.onAction
  });
  const values = useSyncExternalStore(binding.subscribe, binding.getValues, binding.getValues);
  return useMemo2(
    () => ({
      values,
      setValue: binding.setValue,
      setValues: binding.setValues,
      resetValues: binding.resetValues,
      getValues: binding.getValues,
      setOpen: binding.setOpen,
      getOpen: binding.getOpen
    }),
    [binding, values]
  );
}

// src/components/DialRoot.tsx
import { useRef as useRef2 } from "react";

// src/components/island.tsx
import { useEffect as useEffect2, useLayoutEffect, useRef } from "react";
import { jsx } from "react/jsx-runtime";
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect2;
function useMounted(create, update) {
  const mounted = useRef(null);
  useIsomorphicLayoutEffect(() => {
    if (mounted.current) update(mounted.current);
    else mounted.current = create();
  });
  useIsomorphicLayoutEffect(() => () => {
    mounted.current?.destroy();
    mounted.current = null;
  }, []);
  return mounted;
}
var CONTENTS = { display: "contents" };
function useIsland(mount, props, className, block = false) {
  const host = useRef(null);
  useMounted(() => mount(host.current, props), (control) => control.update(props));
  return /* @__PURE__ */ jsx("div", { ref: host, className, style: block ? void 0 : CONTENTS });
}

// src/components/DialRoot.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
function DialRoot({ productionEnabled = isDevDefault, ...props }) {
  const inline = props.mode === "inline";
  const anchor = useRef2(null);
  const options = () => ({
    position: props.position,
    defaultOpen: props.defaultOpen,
    mode: props.mode,
    theme: props.theme,
    versions: props.versions,
    onOpenChange: props.onOpenChange,
    productionEnabled,
    hookName: "useDialKit",
    target: inline && anchor.current?.parentElement || void 0
  });
  const place = (root) => {
    const mark = anchor.current;
    if (inline && mark && root.element.parentNode && mark.nextSibling !== root.element) mark.after(root.element);
    return root;
  };
  useMounted(
    () => productionEnabled ? place(createDialRoot(options())) : null,
    (root) => {
      root.update(options());
      place(root);
    }
  );
  return productionEnabled && inline ? /* @__PURE__ */ jsx2("span", { ref: anchor, className: "dialkit-root-anchor", hidden: true, style: { display: "none" } }) : null;
}

// src/hooks/useDialTimeline.ts
import { useEffect as useEffect3, useId as useId2, useMemo as useMemo3, useSyncExternalStore as useSyncExternalStore2 } from "react";
function useDialTimeline(name, config, options) {
  const instanceId = useId2();
  const id = options?.id ?? `dialkit-${instanceId}`;
  const retainOnUnmount = options?.id !== void 0;
  const staged = {
    name,
    config,
    options: { persist: options?.persist, autoplay: options?.autoplay, loop: options?.loop }
  };
  const binding = useMemo3(
    () => createTimelineBinding({
      id,
      retainOnUnmount,
      // 2.1's generated id, so data it saved for a timeline without an id still loads.
      legacyId: (current) => `${current}-${instanceId}`,
      ...staged
    }),
    // The binding hears of every later name, config and option through stage().
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, retainOnUnmount, instanceId]
  );
  binding.stage(staged);
  useEffect3(() => {
    binding.connect();
    return () => binding.disconnect();
  }, [binding]);
  useEffect3(() => {
    binding.update();
  });
  return useSyncExternalStore2(binding.subscribe, binding.getValues, binding.getValues);
}

// src/components/DialTimeline.tsx
import { memo } from "react";
var DialTimeline = memo(function DialTimeline2({ productionEnabled = isDevDefault, ...props }) {
  const options = () => ({
    theme: props.theme,
    defaultVisible: props.defaultVisible,
    visible: props.visible,
    onVisibilityChange: props.onVisibilityChange,
    defaultOpen: props.defaultOpen,
    productionEnabled,
    hookName: "useDialTimeline"
  });
  useMounted(() => productionEnabled ? createDialTimelineRoot(options()) : null, (dock) => dock.update(options()));
  return null;
});

// src/components/controls.tsx
function Slider(props) {
  return useIsland(mountSlider, props, "dialkit-slider-host");
}
function Toggle(props) {
  return useIsland(mountToggle, props, "dialkit-toggle-host");
}
function TextControl(props) {
  return useIsland(mountTextControl, props, "dialkit-text-host");
}
function SelectControl(props) {
  return useIsland(mountSelectControl, props, "dialkit-select-host");
}
function ColorControl(props) {
  return useIsland(mountColorControl, props, "dialkit-color-host", true);
}
function ImageControl(props) {
  return useIsland(mountImageControl, props, "dialkit-image-host", true);
}
function DialPad(props) {
  return useIsland(mountDialPad, props, "dialkit-pad-host", true);
}
function PathControl(props) {
  return useIsland(mountPathControl, props, "dialkit-path-host", true);
}
function ButtonGroup(props) {
  return useIsland(mountButtonGroup, props, "dialkit-button-group-host");
}
function SpringControl(props) {
  return useIsland(mountSpringControl, props, "dialkit-spring-host");
}
function SpringVisualization(props) {
  return useIsland(mountSpringVisualization, props, "dialkit-spring-viz-host");
}
function TransitionControl(props) {
  return useIsland(mountTransitionControl, props, "dialkit-transition-host");
}
function EasingVisualization(props) {
  return useIsland(mountEasingVisualization, props, "dialkit-easing-host", true);
}
function PresetManager(props) {
  return useIsland(mountPresetManager, props, "dialkit-presets-host");
}
function VersionGallery(props) {
  return useIsland(mountVersionGallery, props, "dialkit-versions-host", true);
}
function ControlRenderer(props) {
  return useIsland(mountControlRenderer, props, "dialkit-controls-host");
}

// src/components/Folder.tsx
import { useRef as useRef3, useState } from "react";
import { createPortal } from "react-dom";
import { jsxs } from "react/jsx-runtime";
function Folder({ title, children, open, defaultOpen = true, isRoot = false, inline = false, onOpenChange, toolbar }) {
  const isSection = !isRoot && !!toolbar;
  const props = { title, open, defaultOpen, isRoot, isSection, inline, onOpenChange };
  const host = useRef3(null);
  const mounted = useRef3(null);
  const [folder, setFolder] = useState(mounted.current);
  useIsomorphicLayoutEffect(() => {
    const body = mounted.current?.body;
    mounted.current?.destroy();
    mounted.current = mountFolder(host.current, props, { host: true, body });
    setFolder(mounted.current);
  }, [isRoot, isSection, inline]);
  useIsomorphicLayoutEffect(() => {
    mounted.current?.update(props);
  });
  useIsomorphicLayoutEffect(() => () => {
    mounted.current?.destroy();
    mounted.current = null;
  }, []);
  return /* @__PURE__ */ jsxs("div", { ref: host, style: isRoot ? CONTENTS : void 0, children: [
    folder && createPortal(children, folder.body),
    folder && toolbar ? createPortal(toolbar, folder.toolbar) : null
  ] }, isRoot ? "root" : "folder");
}
export {
  ButtonGroup,
  ColorControl,
  ControlRenderer,
  DialPad,
  DialRoot,
  DialStore,
  DialTimeline,
  EasingVisualization,
  Folder,
  ImageControl,
  PathControl,
  PresetManager,
  SelectControl,
  Slider,
  SpringControl,
  SpringVisualization,
  TextControl,
  TimelineStore,
  Toggle,
  TransitionControl,
  VersionGallery,
  formatClock,
  useDialKit,
  useDialKitController,
  useDialTimeline
};
//# sourceMappingURL=index.js.map
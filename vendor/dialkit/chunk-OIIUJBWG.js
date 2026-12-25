import {
  createTimelineBinding
} from "./chunk-COJ3FTPZ.js";
import {
  callListeners,
  createPanelBinding
} from "./chunk-QAZGWQHD.js";

// src/vanilla/createDialKit.ts
var nextId = 0;
function createDialKit(name, config, options = {}) {
  const id = options.id ?? `vanilla-${++nextId}`;
  const legacyId = `vanilla-${name}-${nextId}`;
  let settings = options;
  let destroyed = false;
  const subscriptions = /* @__PURE__ */ new Set();
  const binding = createPanelBinding({ id, retainOnUnmount: options.id !== void 0, legacyId, name, config, options: settings });
  binding.connect();
  return {
    id,
    get values() {
      return binding.getValues();
    },
    getValues: binding.getValues,
    setValue(path, value) {
      if (!destroyed)
        binding.setValue(path, value);
    },
    setValues(values) {
      if (!destroyed)
        binding.setValues(values);
    },
    resetValues() {
      if (!destroyed)
        binding.resetValues();
    },
    setOpen(open) {
      if (!destroyed)
        binding.setOpen(open);
    },
    getOpen: binding.getOpen,
    subscribe(listener, immediate = true) {
      if (destroyed)
        return () => {
        };
      const stop = binding.subscribe(() => listener(binding.getValues()));
      const unsubscribe = () => {
        stop();
        subscriptions.delete(unsubscribe);
      };
      subscriptions.add(unsubscribe);
      if (immediate) {
        try {
          listener(binding.getValues());
        } catch (error) {
          unsubscribe();
          throw error;
        }
      }
      return unsubscribe;
    },
    updateConfig(next, nextOptions = {}) {
      if (destroyed)
        return;
      const { name: nextName, ...rest } = nextOptions;
      settings = { ...settings, ...rest };
      binding.update({ name: nextName, config: next, options: settings }, { force: true });
    },
    destroy() {
      if (destroyed)
        return;
      destroyed = true;
      subscriptions.forEach((stop) => stop());
      binding.disconnect();
    }
  };
}
var createDialKitController = createDialKit;

// src/vanilla/createDialTimeline.ts
var nextId2 = 0;
function createDialTimeline(name, config, options = {}) {
  const id = options.id ?? `vanilla-timeline-${++nextId2}`;
  const legacyId = `vanilla-timeline-${name}-${nextId2}`;
  let settings = options;
  let destroyed = false;
  const binding = createTimelineBinding({ id, retainOnUnmount: options.id !== void 0, legacyId, liveAutoplay: true, name, config, options: settings });
  binding.connect();
  const listeners = /* @__PURE__ */ new Set();
  const stop = binding.subscribe(() => {
    if (!listeners.size)
      return;
    const values = binding.getValues();
    callListeners(listeners, values);
  });
  return {
    id,
    // No-ops once destroyed: the binding sees to it.
    play: binding.play,
    pause: binding.pause,
    replay: binding.replay,
    seek: binding.seek,
    get values() {
      return binding.getValues();
    },
    getValues: binding.getValues,
    subscribe(listener, immediate = true) {
      if (destroyed)
        return () => {
        };
      const existing = listeners.has(listener);
      listeners.add(listener);
      if (immediate) {
        try {
          listener(binding.getValues());
        } catch (error) {
          if (!existing) listeners.delete(listener);
          throw error;
        }
      }
      return () => {
        listeners.delete(listener);
      };
    },
    updateConfig(next, nextOptions = {}) {
      if (destroyed)
        return;
      const { name: nextName, ...rest } = nextOptions;
      settings = { ...settings, ...rest };
      binding.update({ name: nextName, config: next, options: settings }, { force: true });
    },
    destroy() {
      if (destroyed)
        return;
      destroyed = true;
      listeners.clear();
      stop();
      binding.dispose();
    }
  };
}

export {
  createDialKit,
  createDialKitController,
  createDialTimeline
};
//# sourceMappingURL=chunk-OIIUJBWG.js.map
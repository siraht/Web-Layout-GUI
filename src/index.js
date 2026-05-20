import React, { useEffect, useMemo, useRef, useState } from 'react';

export const defaultLayoutConfig = {
  breakpoints: [
    { id: 'base', label: 'Base', minWidth: 0, items: {} },
  ],
};

export const defaultContainerLayout = {
  columns: 4,
  rows: 3,
  gap: 20,
  maxWidth: 1600,
  minHeight: 700,
};

const defaultToolFrame = { width: 320, height: 620 };
const defaultStorageKeys = {
  layout: 'web-layout-gui-layout-v1',
  open: 'web-layout-gui-open-v1',
  frame: 'web-layout-gui-frame-v1',
};

const css = `
.layout-tool-toggle {
  position: fixed;
  right: 12px;
  bottom: 12px;
  z-index: 300;
  width: 42px;
  height: 42px;
  border: 1px solid var(--borderline, rgba(20,20,20,0.1));
  border-radius: 50%;
  background: var(--ink, #141414);
  color: var(--panel, #f4f3ee);
  font: 600 0.58rem var(--font-sans, sans-serif);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 14px 34px rgba(20,20,20,0.18);
}
.layout-tool {
  position: fixed;
  left: auto;
  top: 12px;
  z-index: 300;
  width: min(320px, calc(100vw - 24px));
  height: min(620px, calc(100vh - 24px));
  min-width: 220px;
  min-height: 260px;
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 24px);
  display: flex;
  flex-direction: column;
  background: color-mix(in srgb, var(--panel, #f4f3ee) 94%, white);
  border: 1px solid rgba(20,20,20,0.18);
  box-shadow: 0 22px 54px rgba(20,20,20,0.22);
  font-family: var(--font-sans, sans-serif);
  color: var(--ink, #141414);
}
.layout-tool * { box-sizing: border-box; }
.layout-tool-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  align-items: start;
  padding: 10px;
  border-bottom: 1px solid var(--borderline, rgba(20,20,20,0.1));
  cursor: move;
  user-select: none;
}
.layout-tool-kicker {
  display: block;
  margin-bottom: 2px;
  color: var(--ash, #7a7a7a);
  font-size: 0.52rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.layout-tool-title {
  font-family: var(--font-serif, serif);
  font-size: 1.12rem;
  line-height: 1;
}
.layout-tool-close,
.layout-tool-action {
  border: 1px solid var(--borderline, rgba(20,20,20,0.1));
  background: transparent;
  color: var(--ink, #141414);
  cursor: pointer;
  font: 500 0.58rem var(--font-sans, sans-serif);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.layout-tool-close {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  font-size: 0.82rem;
  line-height: 1;
}
.layout-tool-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--borderline, rgba(20,20,20,0.1));
  color: var(--ash, #7a7a7a);
  font-size: 0.56rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.layout-tool-breakpoints {
  display: flex;
  gap: 6px;
  padding: 8px 10px;
  overflow-x: auto;
  border-bottom: 1px solid var(--borderline, rgba(20,20,20,0.1));
}
.layout-tool-breakpoint {
  flex: 0 0 auto;
  min-width: 62px;
  padding: 6px 7px;
  border: 1px solid var(--borderline, rgba(20,20,20,0.1));
  background: transparent;
  color: var(--ash, #7a7a7a);
  cursor: pointer;
  text-align: left;
  font: 500 0.55rem var(--font-sans, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.layout-tool-breakpoint.is-active {
  background: var(--ink, #141414);
  color: var(--panel, #f4f3ee);
  border-color: var(--ink, #141414);
}
.layout-tool-scroll {
  overflow-y: auto;
  padding: 9px 10px 10px;
  flex: 1 1 auto;
  min-height: 0;
}
.layout-tool-section {
  margin-bottom: 10px;
  padding-bottom: 9px;
  border-bottom: 1px solid var(--borderline, rgba(20,20,20,0.1));
}
.layout-tool-section:last-child {
  margin-bottom: 0;
  border-bottom: 0;
  padding-bottom: 0;
}
.layout-tool-row {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr) 42px;
  gap: 6px;
  align-items: center;
  margin-top: 5px;
}
.layout-tool-label {
  color: var(--ash, #7a7a7a);
  font-size: 0.52rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.layout-tool input[type="range"] {
  width: 100%;
  accent-color: var(--ink, #141414);
}
.layout-tool input[type="text"],
.layout-tool select {
  width: 100%;
  min-width: 0;
  border: 1px solid var(--borderline, rgba(20,20,20,0.1));
  background: transparent;
  color: var(--ink, #141414);
  padding: 4px 5px;
  font: 500 0.62rem var(--font-sans, sans-serif);
}
.layout-tool input[type="number"] {
  width: 100%;
  min-width: 48px;
  border: 1px solid var(--borderline, rgba(20,20,20,0.1));
  background: transparent;
  color: var(--ink, #141414);
  padding: 0;
  font: 500 0.62rem var(--font-sans, sans-serif);
}
.layout-tool-item-head {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  align-items: baseline;
  margin-bottom: 4px;
}
.layout-tool-item-name {
  font-family: var(--font-serif, serif);
  font-size: 0.9rem;
  line-height: 1.05;
}
.layout-tool-item-scope {
  color: var(--ash, #7a7a7a);
  font-size: 0.5rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.layout-tool-actions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding: 8px 10px 10px;
  border-top: 1px solid var(--borderline, rgba(20,20,20,0.1));
}
.layout-tool-action {
  min-height: 28px;
  padding: 5px;
}
.layout-tool-output {
  width: 100%;
  min-height: 72px;
  resize: vertical;
  border: 1px solid var(--borderline, rgba(20,20,20,0.1));
  background: rgba(20,20,20,0.04);
  color: var(--ink, #141414);
  padding: 7px;
  font: 0.58rem/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
.layout-tool-resize {
  position: absolute;
  z-index: 2;
  touch-action: none;
}
.layout-tool-resize.left {
  top: 0;
  bottom: 0;
  left: -5px;
  width: 10px;
  cursor: ew-resize;
}
.layout-tool-resize.bottom {
  left: 0;
  right: 0;
  bottom: -5px;
  height: 10px;
  cursor: ns-resize;
}
.layout-tool-resize.corner {
  left: -7px;
  bottom: -7px;
  width: 16px;
  height: 16px;
  cursor: nesw-resize;
}
.layout-tool-resize.corner::after {
  content: "";
  position: absolute;
  left: 5px;
  bottom: 5px;
  width: 6px;
  height: 6px;
  border-left: 1px solid rgba(20,20,20,0.38);
  border-bottom: 1px solid rgba(20,20,20,0.38);
}
`;

export function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

export function cloneLayoutConfig(config) {
  return {
    breakpoints: (config?.breakpoints?.length ? config.breakpoints : defaultLayoutConfig.breakpoints)
      .map((breakpoint) => ({
        ...breakpoint,
        container: { ...(breakpoint.container || {}) },
        items: { ...(breakpoint.items || {}) },
      })),
  };
}

export function sortedBreakpoints(config) {
  return [...(config?.breakpoints || [])]
    .sort((a, b) => Number(a.minWidth || 0) - Number(b.minWidth || 0));
}

export function activeLayoutBreakpoint(config, width) {
  const breakpoints = sortedBreakpoints(config);
  return breakpoints.reduce((active, breakpoint) => (
    Number(breakpoint.minWidth || 0) <= width ? breakpoint : active
  ), breakpoints[0] || defaultLayoutConfig.breakpoints[0]);
}

export function layoutItemStyle(setting, fallback = {}) {
  const columnSpan = Number(setting?.columnSpan ?? fallback.columnSpan);
  const rowSpan = Number(setting?.rowSpan ?? fallback.rowSpan);
  const order = Number(setting?.order ?? fallback.order);
  return {
    ...(Number.isFinite(order) ? { order } : {}),
    ...(Number.isFinite(columnSpan) && columnSpan > 0 ? { gridColumn: `span ${columnSpan}` } : {}),
    ...(Number.isFinite(rowSpan) && rowSpan > 0 ? { gridRow: `span ${rowSpan}` } : {}),
  };
}

export function containerLayoutStyle(setting = {}) {
  const columns = Number(setting.columns ?? defaultContainerLayout.columns);
  const rows = Number(setting.rows ?? defaultContainerLayout.rows);
  const gap = Number(setting.gap ?? defaultContainerLayout.gap);
  const maxWidth = Number(setting.maxWidth ?? defaultContainerLayout.maxWidth);
  const minHeight = Number(setting.minHeight ?? defaultContainerLayout.minHeight);
  return {
    gridTemplateColumns: `repeat(${clampNumber(columns, 1, 12)}, 1fr)`,
    gridTemplateRows: `repeat(${clampNumber(rows, 1, 24)}, 1fr)`,
    gap: `${clampNumber(gap, 0, 80)}px`,
    maxWidth: `${clampNumber(maxWidth, 320, 2400)}px`,
    minHeight: `${clampNumber(minHeight, 0, 1200)}px`,
  };
}

function canUseWindow() {
  return typeof window !== 'undefined';
}

function readJsonStorage(key) {
  if (!canUseWindow()) return null;
  try {
    return JSON.parse(window.localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function defaultFrame() {
  if (!canUseWindow()) return { ...defaultToolFrame, x: 12, y: 12 };
  const width = Math.min(defaultToolFrame.width, Math.max(220, window.innerWidth - 24));
  const height = Math.min(defaultToolFrame.height, Math.max(260, window.innerHeight - 24));
  return {
    width,
    height,
    x: Math.max(12, window.innerWidth - width - 12),
    y: 12,
  };
}

function clampFrame(frame) {
  if (!canUseWindow()) return { ...defaultToolFrame, x: 12, y: 12 };
  const maxWidth = Math.max(220, window.innerWidth - 24);
  const maxHeight = Math.max(260, window.innerHeight - 24);
  const width = clampNumber(frame?.width ?? defaultToolFrame.width, 220, maxWidth);
  const height = clampNumber(frame?.height ?? defaultToolFrame.height, 260, maxHeight);
  return {
    width,
    height,
    x: clampNumber(frame?.x ?? window.innerWidth - width - 12, 12, Math.max(12, window.innerWidth - width - 12)),
    y: clampNumber(frame?.y ?? 12, 12, Math.max(12, window.innerHeight - height - 12)),
  };
}

function injectStyles() {
  useEffect(() => {
    if (!canUseWindow() || document.getElementById('web-layout-gui-style')) return;
    const style = document.createElement('style');
    style.id = 'web-layout-gui-style';
    style.textContent = css;
    document.head.appendChild(style);
  }, []);
}

export function useWebLayoutGui(options = {}) {
  const {
    containerRef,
    items = [],
    layoutStorageKey = defaultStorageKeys.layout,
    openStorageKey = defaultStorageKeys.open,
    frameStorageKey = defaultStorageKeys.frame,
    initialConfig = defaultLayoutConfig,
  } = options;
  const [open, setOpen] = useState(() => {
    if (!canUseWindow()) return false;
    return window.localStorage.getItem(openStorageKey) === 'true';
  });
  const [config, setConfig] = useState(() => {
    const stored = readJsonStorage(layoutStorageKey);
    return stored ? cloneLayoutConfig(stored) : cloneLayoutConfig(initialConfig);
  });
  const [selectedBreakpointId, setSelectedBreakpointId] = useState('base');
  const [containerWidth, setContainerWidth] = useState(0);
  const lastSyncedWidthRef = useRef(null);

  useEffect(() => {
    const container = containerRef?.current;
    if (!container || !canUseWindow()) return undefined;
    const updateWidth = () => setContainerWidth(container.getBoundingClientRect().width);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (!canUseWindow()) return;
    try {
      window.localStorage.setItem(layoutStorageKey, JSON.stringify(config));
    } catch {}
  }, [config, layoutStorageKey]);

  useEffect(() => {
    if (!canUseWindow()) return;
    try {
      window.localStorage.setItem(openStorageKey, String(open));
    } catch {}
  }, [open, openStorageKey]);

  useEffect(() => {
    if (lastSyncedWidthRef.current === containerWidth) return;
    lastSyncedWidthRef.current = containerWidth;
    const activeBreakpoint = activeLayoutBreakpoint(config, containerWidth);
    if (activeBreakpoint?.id && activeBreakpoint.id !== selectedBreakpointId) {
      setSelectedBreakpointId(activeBreakpoint.id);
    }
  }, [containerWidth, config, selectedBreakpointId]);

  const activeLayout = activeLayoutBreakpoint(config, containerWidth);
  const selectedLayout = sortedBreakpoints(config).find((breakpoint) => breakpoint.id === selectedBreakpointId);
  const previewLayout = open ? (selectedLayout || activeLayout) : activeLayout;

  const getItemStyle = (itemId, fallback) => layoutItemStyle(previewLayout?.items?.[itemId], fallback);
  const containerStyle = containerLayoutStyle(previewLayout?.container);

  return {
    config,
    setConfig,
    open,
    setOpen,
    selectedBreakpointId,
    setSelectedBreakpointId,
    containerWidth,
    activeLayout,
    previewLayout,
    containerStyle,
    getItemStyle,
    overlayProps: {
      open,
      onToggle: () => setOpen(true),
      onClose: () => setOpen(false),
      config,
      setConfig,
      selectedBreakpointId,
      setSelectedBreakpointId,
      activeBreakpoint: previewLayout,
      containerWidth,
      items,
      frameStorageKey,
      resetConfig: () => {
        setConfig(cloneLayoutConfig(initialConfig));
        setSelectedBreakpointId('base');
      },
    },
  };
}

const el = React.createElement;

function NumberControl({ label, value, min, max, step = 1, onChange }) {
  const commit = (event) => onChange(clampNumber(event.currentTarget.value, min, max));
  return el('label', { className: 'layout-tool-row' },
    el('span', { className: 'layout-tool-label' }, label),
    el('input', { type: 'range', min, max, step, value, onInput: commit, onChange: commit }),
    el('input', { type: 'number', min, max, step, value, onInput: commit, onChange: commit }),
  );
}

export function WebLayoutOverlay({
  open,
  onToggle,
  onClose,
  config,
  setConfig,
  selectedBreakpointId,
  setSelectedBreakpointId,
  activeBreakpoint,
  containerWidth,
  items = [],
  frameStorageKey = defaultStorageKeys.frame,
  resetConfig,
}) {
  injectStyles();
  const [frame, setFrame] = useState(() => clampFrame(readJsonStorage(frameStorageKey) || defaultFrame()));
  const breakpoints = sortedBreakpoints(config);
  const selectedBreakpoint = breakpoints.find((breakpoint) => breakpoint.id === selectedBreakpointId)
    || activeBreakpoint
    || breakpoints[0]
    || defaultLayoutConfig.breakpoints[0];
  const exportValue = JSON.stringify(config, null, 2);

  useEffect(() => {
    if (!canUseWindow()) return;
    try {
      window.localStorage.setItem(frameStorageKey, JSON.stringify(frame));
    } catch {}
  }, [frame, frameStorageKey]);

  useEffect(() => {
    if (!canUseWindow()) return undefined;
    const clampOnViewportChange = () => setFrame((current) => clampFrame(current));
    clampOnViewportChange();
    window.addEventListener('resize', clampOnViewportChange);
    return () => window.removeEventListener('resize', clampOnViewportChange);
  }, []);

  const updateBreakpoint = (id, patch) => {
    setConfig((current) => ({
      breakpoints: sortedBreakpoints(current).map((breakpoint) => (
        breakpoint.id === id ? { ...breakpoint, ...patch } : breakpoint
      )),
    }));
  };

  const updateItem = (itemId, patch) => {
    setConfig((current) => ({
      breakpoints: sortedBreakpoints(current).map((breakpoint) => {
        if (breakpoint.id !== selectedBreakpoint.id) return breakpoint;
        return {
          ...breakpoint,
          items: {
            ...(breakpoint.items || {}),
            [itemId]: {
              ...(breakpoint.items?.[itemId] || {}),
              ...patch,
            },
          },
        };
      }),
    }));
  };

  const updateContainer = (patch) => {
    setConfig((current) => ({
      breakpoints: sortedBreakpoints(current).map((breakpoint) => {
        if (breakpoint.id !== selectedBreakpoint.id) return breakpoint;
        return {
          ...breakpoint,
          container: {
            ...(breakpoint.container || {}),
            ...patch,
          },
        };
      }),
    }));
  };

  const addBreakpoint = () => {
    const id = `bp-${Date.now()}`;
    const minWidth = Math.max(0, Math.round(containerWidth || 0));
    setConfig((current) => ({
      breakpoints: sortedBreakpoints(current).concat({
        id,
        label: `${minWidth}px`,
        minWidth,
        container: { ...(activeBreakpoint?.container || {}) },
        items: { ...(activeBreakpoint?.items || {}) },
      }),
    }));
    setSelectedBreakpointId(id);
  };

  const removeBreakpoint = () => {
    if (breakpoints.length <= 1) return;
    const nextBreakpoints = breakpoints.filter((breakpoint) => breakpoint.id !== selectedBreakpoint.id);
    setConfig({ breakpoints: nextBreakpoints });
    setSelectedBreakpointId(nextBreakpoints[0]?.id || 'base');
  };

  const resetBreakpoint = () => {
    setConfig((current) => ({
      breakpoints: sortedBreakpoints(current).map((breakpoint) => (
        breakpoint.id === selectedBreakpoint.id ? { ...breakpoint, container: {}, items: {} } : breakpoint
      )),
    }));
  };

  const resetAll = () => {
    if (typeof resetConfig === 'function') {
      resetConfig();
    } else {
      setConfig(cloneLayoutConfig(defaultLayoutConfig));
      setSelectedBreakpointId('base');
    }
  };

  const startDrag = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest('button, input, textarea, select')) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startY = event.clientY;
    const startFrame = frame;

    const handleMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      setFrame(clampFrame({ ...startFrame, x: startFrame.x + dx, y: startFrame.y + dy }));
    };
    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const startResize = (edge, event) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startY = event.clientY;
    const startFrame = frame;

    const handleMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      const nextFrame = { ...startFrame };
      if (edge.includes('left')) {
        nextFrame.width = startFrame.width - dx;
        nextFrame.x = startFrame.x + dx;
      }
      if (edge.includes('bottom')) {
        nextFrame.height = startFrame.height + dy;
      }
      setFrame(clampFrame(nextFrame));
    };
    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  if (!open) {
    return el('button', {
      className: 'layout-tool-toggle',
      type: 'button',
      onClick: onToggle,
      title: 'Open layout tool',
    }, 'Grid');
  }

  const containerControls = [
    { key: 'columns', label: 'Columns', min: 1, max: 12, step: 1, fallback: defaultContainerLayout.columns },
    { key: 'rows', label: 'Rows', min: 1, max: 24, step: 1, fallback: defaultContainerLayout.rows },
    { key: 'gap', label: 'Gap', min: 0, max: 80, step: 1, fallback: defaultContainerLayout.gap },
    { key: 'maxWidth', label: 'Max W', min: 320, max: 2400, step: 10, fallback: defaultContainerLayout.maxWidth },
    { key: 'minHeight', label: 'Min H', min: 0, max: 1200, step: 10, fallback: defaultContainerLayout.minHeight },
  ];

  return el('aside', {
    className: 'layout-tool',
    'aria-label': 'Layout tuning tool',
    style: {
      width: `${frame.width}px`,
      height: `${frame.height}px`,
      left: `${frame.x}px`,
      top: `${frame.y}px`,
    },
  },
    el('div', { className: 'layout-tool-resize left', onPointerDown: (event) => startResize('left', event) }),
    el('div', { className: 'layout-tool-resize bottom', onPointerDown: (event) => startResize('bottom', event) }),
    el('div', { className: 'layout-tool-resize corner', onPointerDown: (event) => startResize('left-bottom', event) }),
    el('div', { className: 'layout-tool-header', onPointerDown: startDrag },
      el('div', null,
        el('span', { className: 'layout-tool-kicker' }, 'Container Query Lab'),
        el('div', { className: 'layout-tool-title' }, 'Box Layout'),
      ),
      el('button', {
        className: 'layout-tool-close',
        type: 'button',
        onPointerDown: (event) => event.stopPropagation(),
        onClick: onClose,
        'aria-label': 'Close layout tool',
      }, 'x'),
    ),
    el('div', { className: 'layout-tool-meta' },
      el('div', null, `Container ${Math.round(containerWidth || 0)}px`),
      el('div', null, `Applied ${activeBreakpoint?.label || selectedBreakpoint.label}`),
    ),
    el('div', { className: 'layout-tool-breakpoints' },
      breakpoints.map((breakpoint) => el('button', {
        key: breakpoint.id,
        className: `layout-tool-breakpoint ${breakpoint.id === selectedBreakpoint.id ? 'is-active' : ''}`,
        type: 'button',
        onClick: () => setSelectedBreakpointId(breakpoint.id),
      },
        el('div', null, breakpoint.label || `${breakpoint.minWidth}px`),
        el('div', null, `${Number(breakpoint.minWidth || 0)}px+`),
      )),
    ),
    el('div', { className: 'layout-tool-scroll' },
      el('section', { className: 'layout-tool-section' },
        el('div', { className: 'layout-tool-item-head' },
          el('div', { className: 'layout-tool-item-name' }, selectedBreakpoint.label),
          el('div', { className: 'layout-tool-item-scope' }, 'Breakpoint'),
        ),
        el('label', { className: 'layout-tool-row' },
          el('span', { className: 'layout-tool-label' }, 'Name'),
          el('input', {
            type: 'text',
            value: selectedBreakpoint.label,
            onInput: (event) => updateBreakpoint(selectedBreakpoint.id, { label: event.currentTarget.value }),
            onChange: (event) => updateBreakpoint(selectedBreakpoint.id, { label: event.currentTarget.value }),
          }),
          el('span'),
        ),
        el(NumberControl, {
          label: 'Min width',
          min: 0,
          max: 1800,
          step: 10,
          value: Number(selectedBreakpoint.minWidth || 0),
          onChange: (value) => updateBreakpoint(selectedBreakpoint.id, { minWidth: value }),
        }),
      ),
      el('section', { className: 'layout-tool-section' },
        el('div', { className: 'layout-tool-item-head' },
          el('div', { className: 'layout-tool-item-name' }, 'Bento Container'),
          el('div', { className: 'layout-tool-item-scope' }, 'Grid'),
        ),
        containerControls.map((control) => el(NumberControl, {
          key: control.key,
          label: control.label,
          min: control.min,
          max: control.max,
          step: control.step,
          value: Number(selectedBreakpoint.container?.[control.key] ?? control.fallback),
          onChange: (value) => updateContainer({ [control.key]: value }),
        })),
      ),
      items.map((item) => {
        const setting = selectedBreakpoint.items?.[item.id] || {};
        const order = Number(setting.order ?? item.defaults.order ?? 1);
        const columnSpan = Number(setting.columnSpan ?? item.defaults.columnSpan ?? 1);
        const rowSpan = Number(setting.rowSpan ?? item.defaults.rowSpan ?? 1);
        return el('section', { className: 'layout-tool-section', key: item.id },
          el('div', { className: 'layout-tool-item-head' },
            el('div', { className: 'layout-tool-item-name' }, item.label),
            el('div', { className: 'layout-tool-item-scope' }, item.scope),
          ),
          el(NumberControl, {
            label: 'Order',
            min: 1,
            max: Math.max(items.length, 12),
            value: order,
            onChange: (value) => updateItem(item.id, { order: value }),
          }),
          el(NumberControl, {
            label: 'Columns',
            min: 1,
            max: item.maxColumnSpan || 12,
            value: columnSpan,
            onChange: (value) => updateItem(item.id, { columnSpan: value }),
          }),
          el(NumberControl, {
            label: 'Rows',
            min: 1,
            max: item.maxRowSpan || 24,
            value: rowSpan,
            onChange: (value) => updateItem(item.id, { rowSpan: value }),
          }),
        );
      }),
      el('section', { className: 'layout-tool-section' },
        el('div', { className: 'layout-tool-item-head' },
          el('div', { className: 'layout-tool-item-name' }, 'Export'),
          el('div', { className: 'layout-tool-item-scope' }, 'JSON'),
        ),
        el('textarea', { className: 'layout-tool-output', readOnly: true, value: exportValue }),
      ),
    ),
    el('div', { className: 'layout-tool-actions' },
      el('button', { className: 'layout-tool-action', type: 'button', onClick: addBreakpoint }, 'Add BP'),
      el('button', { className: 'layout-tool-action', type: 'button', onClick: resetBreakpoint }, 'Clear BP'),
      el('button', { className: 'layout-tool-action', type: 'button', onClick: breakpoints.length > 1 ? removeBreakpoint : resetAll }, breakpoints.length > 1 ? 'Delete BP' : 'Reset'),
    ),
  );
}

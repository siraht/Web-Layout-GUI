# Web Layout GUI

A small React overlay for visually tuning CSS grid layouts by breakpoint.

It provides:

- A draggable and resizable floating control panel.
- Breakpoint records based on measured container width.
- Live controls for container grid settings.
- Live controls for per-item order, column span, and row span.
- `localStorage` persistence and JSON export.

## Install

```bash
bun add git+https://github.com/siraht/Web-Layout-GUI.git
```

## Usage

```js
import { WebLayoutOverlay, useWebLayoutGui } from 'web-layout-gui';

const layoutGui = useWebLayoutGui({
  containerRef,
  items,
  layoutStorageKey: 'my-layout-config',
});

return (
  <>
    <div ref={containerRef} style={layoutGui.containerStyle}>
      {items.map((item) => (
        <div style={layoutGui.getItemStyle(item.id, item.defaults)} />
      ))}
    </div>
    <WebLayoutOverlay {...layoutGui.overlayProps} />
  </>
);
```

Each `item` should have this shape:

```js
{
  id: 'home.hero',
  label: 'Hero',
  scope: 'Home',
  defaults: { order: 1, columnSpan: 4, rowSpan: 2 },
  maxColumnSpan: 12,
  maxRowSpan: 24
}
```

# NicheMind Extension

Your personal mindmap for todos, links, and notes — all visually connected. A Notion-inspired workspace for organizing your thoughts.

## Features

- **Mindmap View**: Full-page interactive graph of all your items
- **Quick Add**: Add todos, links, and notes from the popup  
- **Connect Ideas**: Link related items to see connections
- **Notion-like Design**: Clean, minimal, soft colors — easy on the eyes
- **Export/Import**: Backup and restore your data

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select this folder (`niche-mindmap-extension`)
5. Pin the extension to your toolbar

## Usage

### From the Popup (Quick Actions)
- Click the extension icon in your toolbar
- Add to-dos, save links, or jot down notes
- Click "Open mindmap" to see everything connected

### In the Mindmap
- **Add items**: Use the sidebar to create new nodes
- **Connect items**: Enable "Connect mode" and click two nodes to link them
- **Open links**: Double-click a link node
- **View details**: Click any node to see info in sidebar
- **Pan/Zoom**: Drag to pan, scroll to zoom
- **Reorganize**: Nodes auto-layout but you can drag them around

### Keyboard Shortcuts
- `Ctrl+Shift+M` (or `Cmd+Shift+M` on Mac): Open popup

## Visual Style

Soft, Notion-inspired aesthetic:
- Off-white backgrounds (#ffffff, #f7f6f3)
- Subtle gray borders (#e9e9e7)
- Soft accent colors (blue #2eaadc, orange #fd7e14, green #51cf66, purple #be4bdb)
- Clean typography with proper hierarchy
- Generous whitespace

## Data Storage

Everything is stored locally in Chrome's storage. No cloud, no accounts, no tracking.

## File Structure

```
niche-mindmap-extension/
├── manifest.json       # Extension config
├── popup.html/js/css   # Quick add interface
├── mindmap.html/js/css # Full mindmap view
├── storage.js          # Data layer
├── background.js       # Service worker
├── lib/
│   └── cytoscape.min.js  # Graph visualization
└── icons/              # Extension icons
```

## Customization Ideas

- Change colors in `mindmap.js` (`typeColors` and `typeBgColors` objects)
- Adjust graph layout in the `cose` layout options
- Add more node types in the popup and mindmap

## License

Made for nichebot's twin 👾

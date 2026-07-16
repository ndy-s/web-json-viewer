# JSON Web Viewer

**A secure browser extension that beautifully renders your JSON responses directly in the tab.**

---

## Why I Built This

It started with a small annoyance that kept growing.

Every time I hit a public API endpoint, or opened a local `.json` file in my browser, I'd get greeted by a massive wall of unformatted black-and-white text. And every single time, I'd do the same ritual: select all, copy, open a new tab, search for "JSON formatter", paste it in... and then wonder if I just leaked sensitive data to some random server. 

Honestly, I was tired of hoping these sites weren't storing my payloads. Security matters to me, and pasting private JSON data into unknown third-party websites felt like a massive risk. 

"But why not just install one of the existing JSON formatter extensions?" you might ask. 

Because of **security**. When you look under the hood, many third-party extensions request overly broad permissions (like "read and change all your data on all websites") and quietly include hidden analytics or tracking. Some are even sold to malicious actors who push updates containing adware or spyware. I didn't want to hand over full access to my browsing data or risk a supply-chain attack just to format some JSON. I wanted absolute control—zero telemetry, zero external requests, and a codebase I could trust.

So I built **JSON Web Viewer**, a browser extension that automatically detects and renders JSON responses right in your tab. Everything stays right on your machine. No external sites, no third-party tracking, no data leaks. You visit the URL, the formatted tree appears securely, and life moves on.

---

## What It Does

- **Auto Detection**: Automatically detects JSON pages by content-type and body content. It intercepts the raw page and injects a clean, minimalistic UI directly into the page.
- **Interactive Tree**: Collapsible/expandable nodes with depth guides. Color-coded syntax highlighting for strings, numbers, booleans, null, and keys.
- **Dark / Light Theme**: Auto-detects system preference with a manual toggle in the top corner for premium dark mode or clean light mode.
- **Zero Bloat**: Extremely lightweight and lightning-fast. No popups, no tracking, and no unnecessary UI clutter. Just pure JSON formatting.

---

## Getting Started

### Installation & Production Build

To install and build the extension for production use:

```bash
git clone https://github.com/ndy-s/web-json-viewer.git
cd web-json-viewer
npm install
npm run build
```
This command generates the production-ready files in the `dist/` folder.

### Load in Your Browser

| Browser | Instructions |
|---|---|
| **Chrome / Edge / Brave** | Go to `chrome://extensions/` → Enable Developer Mode → Load unpacked → Select the `dist/` folder |
| **Firefox** | Go to `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → Select `dist/manifest.json` |
| **Safari** | Run `xcrun safari-web-extension-converter dist` to generate an Xcode project. Open the project in Xcode, enable "Allow Unsigned Extensions" in Safari's Develop menu, and click "Run" to build and load the extension. |

### Development Build

If you're looking to modify the code, you can run the development server which watches for changes and rebuilds automatically:

```bash
npm run dev
```

---

## Tech Stack

- **TypeScript** for extension logic
- **Vite** + **@crxjs/vite-plugin** for fast builds and hot-reload
- **Manifest V3** for cross-browser compatibility
- Pure vanilla JS/CSS for zero-dependency rendering

---

## License
MIT

<p align="center">
  <img src="build/icon.png" width="128" alt="Orbit Player icon">
</p>

<h1 align="center">Orbit Player</h1>

<p align="center">
  A keyboard-first video player for macOS that opens straight into your <code>~/Movies</code> folder.<br>
  Thumbnails, folders, and Netflix-style controls that never get in the way of subtitles.
</p>

<p align="center">
  <img alt="macOS" src="https://img.shields.io/badge/macOS-Intel%20%26%20Apple%20Silicon-black?logo=apple">
  <img alt="Electron" src="https://img.shields.io/badge/built%20with-Electron-47848f?logo=electron&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

<p align="center">
  English · <a href="README.id.md">Bahasa Indonesia</a>
</p>

<p align="center">
  <img src="docs/screenshots/library-dark.png" width="49%" alt="Library view, dark mode">
  <img src="docs/screenshots/library-light.png" width="49%" alt="Library view, light mode">
</p>
<p align="center">
  <img src="docs/screenshots/player.png" width="98%" alt="Player with transparent full-width controls">
</p>
<p align="center"><sub>Screenshots use generated sample videos. The interface language is currently Indonesian (see <a href="#localizing">Localizing</a>).</sub></p>

## Why

I wanted a player that behaves the way I watch: open it, see my movie folders, pick something, and control everything with the arrow keys. Orbit Player is that, and nothing more. No account, no network access, no library database. It just reads a folder.

## Features

**Library**

- Opens directly on `~/Movies`, with a sidebar folder tree, folder tiles, and a thumbnail grid with duration badges.
- One-click toggle for hidden folders (`⇧⌘.`, same as Finder).
- Search (`⌘F`), sort by name / newest / size, back and forward history (`⌘[` / `⌘]`), refresh (`⌘R`).
- Thumbnails are generated once and cached locally.
- Follows the system light or dark appearance, with a translucent sidebar.

**Player**

- Full-width, fully transparent controls: no background panel, so burned-in subtitles stay readable. Controls fade out when the mouse is idle.
- Round on-screen indicators with icons only: play/pause in the centre, skip forward on the right, skip back on the left, and a volume ring that fills from 0 to 100%.
- Plays a video from `0:00` every time. Nothing about what you watched is stored.
- Plays the next video in the folder automatically, with playback speed from 0.5× to 2×.
- The title in the control bar is the file name without its extension.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / pause |
| `←` / `→` | Back / forward 5 seconds |
| `↑` / `↓` | Volume up / down 5% |
| `F` | Toggle full screen |
| `Esc` | Exit full screen |
| `M` | Mute |
| `N` / `P` | Next / previous video in the folder |
| `[` / `]` | Slower / faster playback |
| `Backspace` or `⌘[` | Back to the library |
| Double-click video | Toggle full screen |

Library: `⇧⌘.` hidden folders · `⌘F` search · `⌘R` refresh · `⌘[` / `⌘]` history.

## Install

You need macOS, Node.js (a recent version, 20 or newer) and npm. There is no prebuilt download yet, so you build it yourself. It takes a couple of minutes.

```bash
git clone https://github.com/<your-username>/orbit-player.git
cd orbit-player
bash build-mac.sh
```

This builds the app for your Mac's architecture and installs it to `/Applications/Orbit Player.app`.

To run it from source without installing:

```bash
npm install
npm start
```

### One build for Intel and Apple Silicon

```bash
bash build-mac.sh universal
```

This writes `dist/OrbitPlayer-universal.zip`. On the other Mac, unzip it, drag the app into Applications, and clear the quarantine flag:

```bash
xattr -cr "/Applications/Orbit Player.app"
```

> The app is ad-hoc signed, not notarized by Apple, so macOS may block a copy that was downloaded or AirDropped until you run the command above. On first launch macOS also asks for permission to access your Movies folder. Choose **Allow**.

## Supported formats

The library lists `mp4 m4v mov mkv webm avi wmv flv mpg mpeg ts m2ts mts 3gp ogv`.

Playback uses the video decoders built into Electron (Chromium), not macOS's own player. MP4 / MOV / M4V with H.264 and WebM work well. Whether MKV, AVI, WMV or HEVC files play depends on the codecs inside them. If a file can't be decoded, Orbit Player offers **Open with another app** and **Show in Finder** instead of failing silently.

## Using a different folder

The folder is a single constant at the top of [`main.js`](main.js):

```js
const ROOT = path.join(app.getPath('home'), 'Movies');
```

Point it somewhere else, for example `path.join(app.getPath('home'), 'Downloads')`, and rebuild. The app refuses to read anything outside that folder.

## How it works

- **Electron + vanilla JavaScript.** There is no framework and no bundler, so the whole app is about 1,400 lines you can read in one sitting.
- **Thumbnails** are drawn from a hidden `<video>` element onto a canvas, then cached as small JPEGs in the app's data folder. If Chromium can't decode a file, macOS QuickLook is used as a fallback.
- **Privacy.** The app makes no network requests and has no analytics. The renderer runs sandboxed with context isolation and a Content-Security-Policy, and all file access goes through a small IPC layer in `main.js` that rejects paths outside the root folder.

```
orbit-player/
├── main.js            # window, menu, folder listing, thumbnail cache (main process)
├── preload.js         # the small API exposed to the UI
├── renderer/
│   ├── index.html
│   ├── style.css
│   └── app.js         # library + player
├── build/icon.png     # app icon (1024×1024)
└── build-mac.sh       # build, ad-hoc sign, install
```

## Localizing

The interface text is currently in Indonesian. The strings live in `renderer/index.html` and `renderer/app.js`. Search for words like `Pustaka`, `Tersembunyi` and `Cari` to translate them.

## Ideas

- Subtitle files (`.srt` / `.vtt`)
- "Open With → Orbit Player" from Finder, and drag-and-drop
- A folder picker instead of a fixed root
- A translated interface
- Windows and Linux builds. The code is mostly portable, but it is untested outside macOS.

Issues and pull requests are welcome.

## License

[MIT](LICENSE)

<div align="center">

<img src="media/icon.png" width="110" alt="Satellite Tracker icon">

# 🛰️ Satellite Tracker

**Every active satellite in Earth orbit, moving live on a 3D globe on your desktop.**

Track the ISS, GPS, weather satellites and all 11,000+ Starlinks in real time, zoom in until you can see your own city, or shrink the globe down to a see-through widget that sits on your desktop.

![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6?logo=windows&logoColor=white)
![Electron](https://img.shields.io/badge/Built%20with-Electron-47848F?logo=electron&logoColor=white)
![three.js](https://img.shields.io/badge/3D-three.js-000000?logo=threedotjs&logoColor=white)

<img src="media/demo-app.gif" width="760" alt="Satellite Tracker with Starlink loaded, clicking a satellite to see its details">

</div>

---

## ✨ Features

- 🌍 **Live 3D globe.** Satellite positions are worked out every frame from real orbital data, so what you see is where they are right now.
- 🛰️ **11,000+ satellites.** Space stations, the 100 brightest, GPS, Galileo, GLONASS, BeiDou, weather, science and recent launches load at startup. Starlink and *All Active* switch on and off with one click.
- 🔎 **Click any satellite** to see its owner, country, launch date, time in orbit, altitude, speed, orbit type and more. You can also draw its orbit or follow it with the camera.
- 🔍 **Search** by name or NORAD ID.
- ⏩ **Time controls:** pause, or run at 1×, 10×, 60× or 600× speed.
- 🏙️ **Street-level zoom.** Zoom in and real satellite photos load over the globe, sharp enough to pick out cities, roads and coastlines.
- 🖥️ **Desktop widget mode.** Just the globe and its satellites: no window and a see-through background.
- 🎨 **4 widget themes:** Default, Matrix, Cyberpunk and Retro.

## 📸 Screenshots

### The full app

![The full app with the control panel and globe](media/app-overview.png)

### Starlink loaded and a satellite selected

![More than 11,000 satellites with Starlink loaded, and the details panel for one Starlink satellite](media/starlink.png)

## 🖥️ Desktop widget mode

Click **Switch to Desktop Widget** and the tracker turns into a borderless, see-through globe that lives on your desktop. The satellites keep moving while the globe stays put.

<div align="center">
<img src="media/widget-cyberpunk.gif" width="380" alt="The widget in the Cyberpunk theme, with satellites moving">
</div>

![The widget sitting on a Windows desktop](media/widget-on-desktop.png)

**Right-click the globe** for the widget menu:

<img src="media/widget-menu.png" width="380" alt="The widget's right-click menu">

| Do this | To |
| --- | --- |
| **Right-click** the globe | Change size, speed and theme, turn Starlink on or off, go back to the full app, or quit |
| **Hold the middle mouse button** on the globe and drag | Move the widget anywhere on screen |
| **Stay on desktop / Always in front** | Choose whether other windows cover the widget, or it stays on top of everything |
| **Start in widget mode** | Open straight into the widget next time |

The widget remembers everything: its spot on screen, size, theme, speed and the globe angle you set in the full app. The installer also adds a **Satellite Tracker Widget** shortcut that opens straight into widget mode.

### 🎨 Themes

![The four widget themes: Default, Matrix, Cyberpunk and Retro](media/themes.png)

## ⬇️ Download and run

### Option 1: install it (easiest)

If there's a file under **[Releases](../../releases)** on the right of this page, download **Satellite Tracker Setup.exe** and double-click it.

> Windows may show a blue *"Windows protected your PC"* box, because the app isn't signed with a paid certificate. Click **More info**, then **Run anyway**.

### Option 2: build it yourself

The installer is too big to keep in the repository, so you can build it from the code instead. It takes about 5 minutes.

1. Install **[Node.js](https://nodejs.org)** (choose the **LTS** version).
2. Get the code. Click the green **Code** button, then **Download ZIP**, and unzip it. Or, with Git:
   ```bash
   git clone https://github.com/Morpheoso/Satellite-Tracker.git
   cd Satellite-Tracker
   ```
3. Open a terminal in that folder and install the tools it needs:
   ```bash
   npm install
   ```
4. Run it:
   ```bash
   npm start
   ```
5. Make your own installer (optional):
   ```bash
   npm run dist
   ```
   The installer appears in the `dist` folder as **Satellite Tracker Setup x.x.x.exe**.

## 🎮 Controls (full app)

| Mouse | Action |
| --- | --- |
| Left-drag | Spin the globe |
| Scroll wheel | Zoom in and out (it slows down near the ground) |
| Right-drag | Pan |
| Click a satellite | Show its details |
| ☰ button | Show or hide the control panel |
| `Alt` | Show the menu (switch to widget, reload, full screen) |

## ⚙️ How it works

- **Orbital data:** [CelesTrak](https://celestrak.org) GP data, through a GitHub mirror.
- **Orbit maths:** [satellite.js](https://github.com/shashwatak/satellite-js) runs the SGP4 model to place every satellite each frame.
- **3D graphics:** [three.js](https://threejs.org).
- **Close-up imagery:** Esri World Imagery (© Esri, Maxar, Earthstar Geographics).
- **Satellite details:** OrbitalWiki.
- **Desktop app:** [Electron](https://www.electronjs.org), packaged with electron-builder.

The app needs an internet connection to download satellite data and map imagery.

## 📁 Project files

| File | What it does |
| --- | --- |
| `tracker.html` | The tracker itself: the globe, satellites, panel and themes |
| `main.js` | Starts the app and runs the windows, widget mode and right-click menu, and saves settings |
| `preload.js` | A small, safe bridge between the page and the app |
| `build/` | The app icon and an installer script that adds the widget shortcut |
| `package.json` | The app's name and version, plus its start and build commands |

## ⚠️ Disclaimer

Positions are approximate and for fun and learning only. Don't use them for navigation or collision avoidance.

---

<div align="center">Made by <a href="https://github.com/Morpheoso">Morpheoso</a> 🌌</div>

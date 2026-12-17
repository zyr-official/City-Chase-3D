# City Chase — Arcade Driving

A small, GitHub-ready low-poly arcade driving game inspired by overhead city chase games. Built with HTML, CSS, JavaScript and Three.js.

## Run locally

Because this project uses JavaScript modules, run it through a local web server (not by double-clicking `index.html`).

### Easy option: VS Code
1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

### Python option
```bash
python -m http.server 8000
```
Then open http://localhost:8000

## Publish with GitHub Pages
1. Create a new repository on GitHub.
2. Upload all files from this folder (`index.html`, `style.css`, `game.js`, `README.md`).
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish. Your game will be available at the Pages URL shown there.

## Controls
- **A / D** or **Left / Right**: steer
- **W / Up**: accelerate
- **S / Down**: brake
- On touch screens, use the on-screen buttons.

## Notes
- Three.js is loaded from jsDelivr, so an internet connection is required when the game runs.
- This is a starter version. It uses procedural low-poly shapes rather than external art assets.

# REVA Science Projects — Presentation Guidelines & Mentor Briefing

A production-quality, smart-board-ready 16:9 slide presentation built with **pure HTML, CSS, and vanilla JavaScript** (zero frameworks, zero build tools, zero npm). Designed for the **REVA (R-E-V-A) University Science Projects** mentor briefing at **National School of Sciences (NSS), Kathmandu**.

## How to Run

1. Download or clone this repository.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).
3. No internet connection or local server is required — everything (including 2D SVG diagrams and font fallbacks) works **100% offline**.

## Smart Board & Navigation Features

- **1920×1080 Scaled Stage:** Automatically scales with CSS `transform` to fit any 16:9 smart board, projector, or laptop screen (`1366×768`, `1920×1080`, `4K`) with clean letterboxing.
- **Large Touch Controls:** Bottom-corner `Prev` and `Next` buttons with `76px` height for effortless tapping.
- **Swipe Gestures:** Swipe left or right anywhere on the stage using touch or pointer events.
- **URL Hash Sync:** Tracks the active slide (`#slide-1` .. `#slide-22`) so refreshing keeps your place.
- **Slide Overview Grid:** Click `Overview (O)` to jump directly to any slide.
- **Mentor Notes:** Toggleable yellow speaker notes at the bottom of slides.
- **10-Minute Presenter Timer:** Built-in countdown widget (`10:00`) to practice or enforce the official time limit.
- **Copyable Code Blocks:** One-click `Copy` buttons on all code and AI prompt snippets.

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `→` / `↓` / `Space` / `PageDown` | Next slide |
| `←` / `↑` / `PageUp` | Previous slide |
| `Home` / `End` | Jump to first / last slide |
| `N` | Show / hide Mentor Notes |
| `O` | Open / close Slide Overview grid |
| `F` | Toggle Fullscreen mode |
| `T` | Show / hide 10-Minute Presenter Timer |
| `Esc` | Close Slide Overview modal |

## Project Structure

```text
reva-projects/
├── index.html      # Complete 22-slide presentation deck
├── style.css       # Dark navy + teal/amber theme, 16:9 scaling, animations
├── script.js       # Navigation, touch swipe, timer, overview, copy, Mermaid fallback
├── README.md       # Documentation and build instructions
└── assets/         # Folder for optional offline PNG/SVG diagram backups
```

## How to Edit Slides

Each slide is a `<section class="slide">` inside `<div class="slides">` in `index.html`:

```html
<section class="slide" data-section="Section 2: Device Information" data-title="My Custom Slide">
  <div class="slide-header reveal reveal-1">
    <h2 class="slide-title">Your Slide Title</h2>
    <p class="slide-subtitle">Short one-line summary.</p>
  </div>
  <!-- Your cards, diagrams, or lists here -->
</section>
```

- Set `data-section` to update the top-left section pill.
- Set `data-title` to set the label shown in the `Overview (O)` grid.
- Keep body text at **24px+** and limit each slide to one main idea.

## How to Push to GitHub & Enable GitHub Pages

1. Create a new **public** repository on GitHub.
2. Run these commands inside your project folder:

```bash
git init
git add .
git commit -m "Add REVA science project presentation"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

3. *(Optional)* Enable **GitHub Pages**:
   - Open your repository on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
   - Your presentation will be live at `https://<your-username>.github.io/<your-repo>/`.

## Quick Customization Points

1. **Colors:** Edit CSS variables (`--bg-stage`, `--accent-teal`, `--accent-amber`) at the top of `style.css`.
2. **Fonts:** Update `--font-heading`, `--font-body`, and `--font-mono` in `style.css` (and the Google Fonts link in `index.html`).
3. **Add a Slide:** Copy any `<section class="slide">` block in `index.html` — slide counters and overview items update automatically.
4. **Change Timer Duration:** Edit `TIMER_SECONDS_DEFAULT` in `script.js` (default is `10 * 60` seconds).
5. **Hide Mentor Notes by Default:** Add `class="hide-notes"` to `<body>` in `index.html`.

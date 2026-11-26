# Baidi Wang — After Hours

An illustrated, full-screen portfolio built with React 19, TypeScript, Vite, and plain CSS. Six inhabited apartment windows open real project stories; the RESUME shop opens the existing résumé, and the USPS storefront copies the contact email.

## Development

Use Node 22.12 or later (required by the existing oxlint dependency).

```sh
npm install
npm run dev
npm run check
```

`check` runs TypeScript, oxlint, the scene behavior checks, and the production build. Vite outputs `dist/`. The homepage is a single viewport; case studies scroll inside a native modal dialog. The production host must serve the root HTML at the site URL. There is no backend or new runtime dependency.

All six project windows now open one shared room-highlight viewer over the live street. The selected room keeps its original light and animation; one navy wash dims everything else. Desktop panels sit over the opposite building, joined to the selected window by a short cream spill and localized edge reflection. Existing media keep their own portrait or landscape proportions.

Phone and tablet viewers frame the actual selected room in the upper 28% of the viewport at the existing scene scale. An expandable navy sheet fills the remaining space. Its title, close/expand controls and project tabs stay outside the single content scroller. Close, backdrop click or Escape stops playback, restores lighting/camera and returns focus to the selected window. Pocket keeps its approved portrait preview and original full-demo recording. Grouped projects preserve individual hashes and tab order. MetroCard and the earlier Pocket-only viewer routes are retired for all projects. See [shared-project-viewer.md](docs/shared-project-viewer.md) for architecture, validation and release workflow.

Historical Pocket and MetroCard experiment documentation remains for provenance; those presentations are no longer connected to project windows.

## Content

- `src/content.ts` remains the source for the existing verified project copy, project links, media, personal links, and résumé.
- `src/scene/projects.ts` maps those records to the six reference room coordinates and centralizes `contactEmail`, `resumeUrl`, `linkedinUrl`, and `xUrl`.
- The bottom icons link to the verified LinkedIn profile and the user-provided X profile, `https://x.com/baidi_wang`.
- Existing `#lily`, `#breadcrumb`, `#google-play`, `#look-closer`, `#data-visualization`, `#little-helper`, and `#desol` links still open their project context. `#pocket` opens the new iOS project; `#ai-projects` groups Look Closer and Breadcrumb, while their individual hashes select the corresponding tab. `#games` opens Games & XR.
- No project claims, achievements, or metrics were added. Games preserve both existing full entries and the existing XR links. Axios retains its actual writeup.

## Scene

`src/scene/engine.ts` draws the residents, cat, snow, and yielding traffic with Canvas 2D. `sprites.json` preserves the prototype's original frame crops and anchors. Room coordinates use the original 1536 × 1024 world; every visual layer and hit target belongs to the same responsive world.

The desktop camera reserves a quiet sky area for the identity and fits the complete scene with a matching panoramic surround; mobile keeps the artwork at a readable scale and supports native horizontal swiping plus West/East buttons. There is no persistent project directory. Focused and hovered windows show one paper caption beside the room, over its balcony/courtyard space, while the resident responds with a different pose. Touch visitors tap a window to open its project directly. Standard modified-click and new-tab link behavior are preserved.

Native `<dialog>` provides keyboard focus containment and makes the street inert while a project is open. Project navigation follows floor order. Wide-screen sound/motion and LinkedIn/X controls stay on the empty side facades; narrower layouts keep unboxed edge controls. Optional quiet city-snow ambience starts off and pauses during case studies. Reduced motion starts paused; hidden tabs suspend scene motion and media. Selected households continue their original activity while the viewer is open unless motion is paused.

## Assets

- `public/scene/` includes extracted transparent reference sprites and generated matching illustration assets.
- `public/fonts/` self-hosts Henny Penny for the homepage name and Manrope for project headings, tooltips, and case-study text (Latin WOFF2).
- `public/media/` and `public/BaidiWangResume.pdf` are the original project demos and résumé.
- See `docs/scene-assets.md` for illustration provenance and generation prompts.

The old typewriter components and artwork remain in the repository for reference; they are no longer imported into the application bundle.

Design and maintenance rules live in `AGENTS.md`, including the user’s instruction to avoid unnecessary secondary labels and descriptions. The globally installed Impeccable skill supplies additional design guidance; the user’s illustrated direction takes precedence. Small authored cursor SVGs are in `public/cursors/`.

## Deployment

The GitHub repository is `baidiwang/portfolio` (renamed from `baidiwang/typefolio`). Its `main` branch hosts the apartment portfolio. The complete previous typewriter version is preserved on the `typewriter` branch at commit `f485b3134fca33e661a96c9fd3b699077370cd1d`.

The Vercel project remains `typefolio` in `baidiwangs-projects`, serving https://baidiwang.vercel.app. Push validated changes to its connected `main` branch to trigger production deployment. The project uses the Vite preset, Node 24, `npm run build`, and the `dist` output directory.

Run `npm run check` before publishing. Local `.vercel` account linkage and `.impeccable` review captures are ignored by Git; `.vercelignore` also excludes source artwork and documentation from CLI deployment uploads. Project comparison studies remain development-only.

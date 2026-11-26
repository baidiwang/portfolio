# Pocket responsive live-street viewer

November 26, 2026. The approved `Warm Light Links Room and Panel.png` is a layout/light reference only. Pocket reuses the existing live homepage artwork, camera, sofa-room mapping, resident and cat. Other projects keep MetroCard.

## Presentation

Desktop keeps the left-building modal at x11.3%, width42.7%, maximum760px. The initial 1440×900 modal is509px tall, about24% shorter than the preceding668px version. The description aligns with the complete portrait's top. Manrope/off-white typography, original description and development status remain intact. The phone poster is a native keyboard-accessible toggle button with Play/Pause preview labels, a discreet play mark and no separate playback row. Watch full demo is the primary action beside it; Visit project keeps the same URL. About this project retains the existing expandable body.

The navy wash has an exact opening at the actual mapped room bounds. A restrained SVG spill crosses only a short gap from the window to the facing modal edge, with a localized warm edge reflection and faint surface patch. The effect reads room/panel geometry on resize and scroll. It disappears for overlaps, excessive distance, offscreen rooms or an expanded bottom sheet. No replacement illustration, whole-card gold border, new media, or new dependency is introduced. The existing artwork has no separate tree/railing foreground plate; the low-opacity spill preserves the visible ink instead of adding copied architecture.

At1000px and narrower, Pocket becomes an internally scrolling bottom sheet. Its initial height leaves the selected room visible where space permits. Expand/Collapse changes the available reading space and capped portrait size. The close and expansion controls stay outside the scroller, with safe-area padding. Narrow layouts reuse the homepage's native horizontal street scroll to expose the selected room; the world artwork is never stretched or zoomed. Background input and page scrolling stay blocked by the native dialog.

## Media and behavior

Both existing recordings are unchanged: the320×664 four-second preview and original50-second full demo. The original opens separately at `/?pocketDemo=full#pocket` with native playback controls. Opening it pauses the preview. Close, Escape and unmount pause playback; hidden tabs pause video and suspend the existing scene/transition clock. Closing removes lighting and restores Pocket-trigger focus without moving the camera. Paused/reduced-motion preferences retain short opacity changes and disable reflection transitions. Resize restores focus to close if a focused responsive control becomes hidden.

Pocket now uses this viewer in production as well as development. Historical lighting/room/illustration experiments remain unmodified local files and are not imported by the shipping path. `?rooms=metro#pocket` is a development-only incumbent comparison. Deployment uses the repository's established main branch and existing Vercel integration; do not create a second deployment if the Git push has already triggered one.

## Validation and review

`npm run check` covers TypeScript, lint, existing scene behavior and production build. Added checks verify the mapped room opening, light origin and receiving edge, short-gap limits, no light across overlaps/expanded sheets/offscreen rooms, and mobile reflection geometry. Existing yielding, street exits, hover reactions, suspension, smoke and timing checks remain unchanged.

Actual rendered captures and measured geometry are in `.impeccable/review/pocket-responsive/`: desktop1440×900, reference1243×1266,1280×720, short laptop1280×600, wide1920×900, tablet landscape1024×768, tablet768×1024, phone390×844 and short phone375×568. Expanded tablet/phone/details states are captured separately. Keyboard/pointer playback, full-demo access, expanded reading, close/Escape, focus wrapping/restoration and resizing are verified before publishing. Independent review and deployment evidence are recorded alongside the local captures.

Long content scrolls inside the sheet/modal. On the shortest collapsed phone, use Expand or internal scrolling to reach later actions and details. Browser QA uses the in-app browser, with source/behavior checks for reduced motion and hidden tabs; it is not an exhaustive physical-device matrix.

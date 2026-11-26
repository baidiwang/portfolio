# Shared live-street project viewer

The current production interaction applies to every room. `SceneProjectViewer` consumes the unchanged six-window mapping and verified project content. MetroCard, the study wrapper, room zoom and Pocket-only presentations are no longer connected to project entry. Pocket compatibility exports delegate to the shared implementation.

## Scene and light

Desktop keeps the original world scale and camera. A navy SVG wash has a precisely registered opening at the actual selected room's DOM bounds. The flat navy panel sits over the opposite building. `projectViewerGeometry.ts` derives a short cream spill and local receiving reflection from the rendered room and panel edges; `RoomLightConnection` paints them above the wash and below the text. Existing foreground tree/railings remain visible. There is no replacement illustration or global golden border.

At 1000px and narrower, the existing world translates at its original scale to frame the selected room within the upper 28% of the dynamic viewport. No layer scales independently. The initial sheet occupies 72dvh; expanding leaves a safe top margin and fades the spatial spill. ResizeObserver, viewport resize and native street scroll keep room, cutout, canvas camera and reflected light registered. Close restores the original transform.

## Reading and media

The header and group tabs sit outside one internally scrolling body. Portrait media use roughly 46% of usable phone width with a height cap; landscape videos and the original Axios map retain their native proportions. The sheet respects dynamic viewport height, safe areas, background scroll locking and overscroll containment.

All descriptions, roles, project links, technology lists, game projects and XR links remain sourced from existing data. The Axios image is the repository's existing credited graphic. Pocket retains its approved four-second portrait preview and untouched 50-second original. No video or new artwork was generated or edited. Preview poster is an accessible stateful play/pause target; other videos have native controls. Full recordings open in a shared separate player with native playback controls.

Native dialog modality, contained keyboard focus, Escape/backdrop/close, focus restoration, hidden-tab media suspension and reduced-motion behavior are preserved. Closing removes and pauses all viewer video. Group tabs retain Look Closer/Breadcrumb and Little Helper/Desol order, individual hashes and keyboard arrow navigation. Previous/next follows Google Play, Pocket, Lily, AI projects, Games & XR, Axios.

## Validation

`npm run check` runs TypeScript, oxlint, scene checks and the production build. `scripts/check-project-viewer.mjs` checks all deep links, real media files, grouped ordering, mirrored desktop light sources/receivers, native-scale mobile framing, short/tablet layouts and expanded-light cleanup.

Rendered desktop (1440×900) and phone (390×844) coverage includes Google Play, Pocket, Lily, Look Closer, Breadcrumb, Little Helper, Desol and Data Visualization at Axios. Playback and close cleanup cover every video on both sizes. Further captures cover 1280×600 laptop, 768×1024 tablet, 375×568 short phone and 320×568 small phone. Details expansion, initial/expanded scrolling, fixed headers, group-tab keyboard behavior, floor navigation, paused motion, backdrop/Escape, focus return and resize are exercised. These are browser viewport checks, not physical-device certification.

Actual review captures and test receipts live under the ignored `.impeccable/review/shared-project-viewer/` directory. The source-only design detector runs once; it does not measure rendered contrast. Visual review remains authoritative for light visibility, registration and hierarchy.

## Release

Validate the exact staged tree, commit only this feature, and push `main` to the established `baidiwang/portfolio` Git remote. The connected Vercel `typefolio` project deploys automatically. Inspect that deployment by commit and verify the public `https://baidiwang.vercel.app` alias and generated assets before reporting Ready. Do not create a duplicate CLI deployment.

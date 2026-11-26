# Production room-light discrepancy

The deployed shared viewer at commit a65c89b was inspected before editing at the public `https://baidiwang.vercel.app/#pocket` URL. Fresh isolated Chrome profiles (158.0.8127.88), device scale1 and browser zoom100% captured1440×900,1920×1080 and2560×1440. A separate WebKit document corroborated the measurements. No evidence supports a browser-cache explanation.

## Verified causes

- At the requested1440×900 and1920×1080 sizes, complete disappearance was not reproduced: both groups had opacity1, with spill above the navy wash and receiving SVG above the panel background. The old spill was a nearly rectangular, uniformly blurred pale band. The localized reflection was too weak to read reliably as light.
- The receiving edge was only1.2px wide before a1.4px blur and panel clipping. At1920×1080, the old surface started at y180.46 while the panel started at y244.86: approximately64px of its upper area lay outside the panel. The edge's top44px was also clipped. This was measured on the actual rendered production elements.
- Complete disappearance was reproduced at2560×1440. A hard desktop280px gap guard, plus a distance strength term that reaches zero, removed both parts across the measured513px gap. This explains a verified responsive failure; it does not establish the user's exact browser or viewport.

## Correction

Only the shared light renderer, its geometry and relevant checks change. Panel placement, dimensions, typography, project data, media, navigation and homepage artwork stay unchanged.

The source contour overlaps inside the real open window before the exact room cutout clips it, curves softly toward the panel and continues behind its edge. Cross-field falloff and bounded feathering replace the flat-ended band. The receiver is anchored so its full localized surface patch fits vertically inside the actual panel; a short softened curved glint sits just inside the facing edge. The rest of the panel remains navy.

The desktop distance cutoff no longer disables the receiver. Over long gaps the spill progressively weakens and diffuses, with bounded source/receiving radii; it does not become a wide hard spotlight or panel perimeter. Offscreen rooms, overlapping geometry and expanded mobile sheets still suppress inappropriate connections. Lighting remains static when motion is reduced.

## Verification and release

`npm run check` covers TypeScript, lint, scene behavior and production build. Geometry regressions use the measured production room/panel rectangles, ensure source anchors remain inside the room and complete receiving patches remain inside panel bounds, and cover the formerly disabled513px gap. Existing mapping, media, floor order and narrow-frame checks remain intact.

Rendered Chrome checks use isolated profiles and actual `prefers-reduced-motion: reduce` emulation. Required review captures include full-size production before images and local corrected1440/1920 images, wide-screen, mirrored panel, static reduced-motion and mobile reading states. Do not treat DOM presence alone as proof of lighting. Publish only after visual review and exact staged checks; use the existing main→Vercel automatic deployment and verify the public URL again afterward. Final production captures/receipts are stored in the ignored `.impeccable/review/light-discrepancy/` folder.

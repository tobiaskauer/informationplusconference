# Icons

Drop the full pixelarticons SVG set here — one file per icon, e.g. `calendar.svg`,
`map-pin.svg`, `megaphone.svg` (kebab-case filenames, no subfolders).

`src/components/Icon.astro` reads from this folder first (your vendored full set),
and automatically copies any missing icon from the installed `pixelarticons` set.
So you can add them all at once, or incrementally.

Use them as `<Icon name="filename-without-extension" />`.

Run `npm run build` locally before committing. Every rendered icon (including
names from content and expressions) is checked. Missing SVGs are copied from
`node_modules/pixelarticons/svg/` into this folder and logged. Include those new
files in your commit with the code that uses them. Existing vendored SVGs are
never overwritten. Development previews also copy icons as pages are rendered.

GitHub Actions runs `npm ci`, which restores the npm free set; icons installed
only by a local Pro upgrade must therefore be committed here. If an icon is
missing from both locations, the build fails with the icon name and instructions.

For correct theming each SVG should keep `fill="currentColor"` and a `0 0 24 24`
viewBox (the free set already does); the component inlines the inner markup and
applies size/color via CSS.

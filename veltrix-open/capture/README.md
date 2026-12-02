# Capture notes

Recorded with [Craft Anything](https://github.com/storytold/craft-anything) `0.6.1` on 2026-12-02.

## How it was captured

`web_site_capture` needs the browser opened by `web_site_open` in the **same session**. The CLI
closes its browser after every command, so both tools were called through the MCP server:

```bash
craft-anything-cli mcp --allow-run --project /tmp/veltrix.cany
# tools/call web_site_open      { url, width: 1440, height: 1000, settle_ms: 2500 }
# tools/call web_site_capture   { output_directory, widths: [1440, 1024, 390],
#                                 max_height: 20000, noise_pass: true }
```

The capture was written outside the repository:
`/tmp/veltrix-capture/` (`capture.json`, full-page screenshots at each width, noise masks and a
README summary). Screenshots were used only for local comparison and are not redistributed.

The run reports `clean_room: true`: it kept what a visitor sees (screenshots, visible text,
measured styles and layout), not the page's HTML, CSS rules, scripts or network requests.

## What the capture measured

### Type and colour

| Item | Value |
| --- | --- |
| Fonts | `"Inter Tight", sans-serif`, `"Instrument Serif", sans-serif` |
| Text sizes | `100.8px` h1 · `64px` section h2 · `32px` card h3 · `24px` work h3 · `16px` body · `14px` meta |
| Weights | `400` and `500` only |
| Text colours | `#ffffff`, `#ffffffcc`, `#ffffff99` |
| Backgrounds | `#0e0e0f` page, `#000000` footer, `#ee4305` accent, `#d34410` accent hover, `#ffffff1a` / `#ffffff26` surfaces |
| Radii | `4px` cards, `40px` large media, `64px` pills, `8px` small |
| Shadow | `rgba(0,0,0,.3) 0 4px 15px` |
| Max width | `2000px` |

### Layout at each width

| Width | Section padding | h1 / h2 / h3 | Text | Columns |
| --- | --- | --- | --- | --- |
| 1440 | `100px 0` | `101 / 64 / 32` px | 16 px | hero 3, works 2, services 4, process 1, quotes 3 |
| 1024 | `100px 0` | `100 / 64 / 32` px | 16 px | works 2, services 4, quotes 3 |
| 390 | `64px 0` | `52 / 32 / 20` px | 16 px | works 1, services 1, quotes 1 |

Content column padding is `64px` per side at desktop; the page never scrolls sideways at the three
measured widths.

### Content structure

Headings recorded by the engine: `Where Bold Strategy Meets` / `Innovation`, then
`Discover the future…`, `Our selected works`, four work titles, `What we offer`, four service
titles, `How we work` with numbered steps `01–04`, `Hear from our clients`, FAQ questions, and
`Contact us and let's / create something great`. Ten images, 28 links, no forms.

### Accessibility flags

Images without alt: `0`. Unnamed controls: `2` (two bare `<a>` elements in the original). The
rebuild names every control.

## Light theme

The original is a dark site. The rebuild keeps its measured type, spacing, accent and layout but
renders a light theme by default, with the dark palette available from the header switch. The light
values are a design decision, not captured values:

| Item | Light build |
| --- | --- |
| Page / footer | `#f5f1eb` / `#ebe4da` |
| Surface / raised | `#fffdf9` / `#f1ebe2` |
| Text / muted | `#141210` / `#514a43` |
| Lines | `rgba(23,20,17,.14)` and `.085` |
| Hero art | `bg-streaks-light.svg` (sunlit ribbons) |

Contrast was checked against WCAG AA for body text on `#f5f1eb`; large display type keeps the
original's softer gradient.

## How this was used

The measured tokens drive `assets/css/style.css`: the type scale, the `100px/64px` section
rhythm, the `64px` gutter, the accent pair and the surface opacities. The outline's x/y values were
used to match the hero (copy left, description right, CTAs on the same baseline) and the two-column
work stagger. See [`../checks/README.md`](../checks/README.md) for the remaining differences.

# Redesign

Eight complete portfolio directions plus a shared design switcher. Static HTML/CSS, no build step.

The root `index.html` redirects to the last design you viewed, or Swiss on a first visit. Force one with `/?design=os` (or any slug).

Every page under `redesign/` loads `switcher.js` and `switcher.css`. The Design tab on the right edge opens a panel with all eight, plus Previous / Next cycle buttons. The choice is saved in `localStorage` under `mk-design`.

| Folder | Direction |
| --- | --- |
| `swiss/` | International Typographic Style, 12-column grid, one red accent |
| `minimal/` | Quiet minimalism, single narrow column, serif display |
| `maximal/` | Maximalist collage, acid palette, Anton display type |
| `brutal/` | Web brutalism, hard borders, raw system type |
| `cyber/` | Cyberpunk HUD, terminal, neon, operator ID |
| `retro/` | 1970s print, warm paper, Fraunces, arch portrait |
| `liquid/` | Glassmorphism, drifting gradient blobs, frosted panels |
| `os/` | Out-of-the-box: the portfolio is a draggable desktop OS |

`redesign/index.html` is a text index of all eight. All pages use the same content and link to the existing `blogs/`, `assets/`, and `pages/` paths. Nothing under those folders was changed.

The OS page accepts `?noboot` to skip the boot screen. Boot otherwise dismisses after 1.5s or on click.

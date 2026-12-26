# G-Code Generator

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25544595.svg)](https://doi.org/10.5281/zenodo.25544595)

**Version 2.0.0** · JavaScript · English and Russian · [MIT License](LICENSE)

Generate and preview laser melting paths for a laser welding machine in millimetres using absolute coordinates.

The browser application generates metric G-code with absolute coordinates, animates the toolpath and exports plain text. It operates offline and does not connect to the machine.

## Run the application

1. Download the release ZIP, extract it and open **G-Code Generator.html** in a modern desktop browser. No installation or internet connection is required.
2. Choose **EN** or **RU**. Review **Machine** before generating the G-code.
3. Select a pattern, enter the dimensions in millimetres and set travel speed in mm/min. The **Overlapping** field is the spacing between adjacent tracks in millimetres. Decimal points and commas are accepted.
4. Select **G-Code**, inspect the animation and compare the generated instructions with the intended path. **Save** exports a .tap file or a .txt.

| Pattern | Controls |
| --- | --- |
| Square Grid | Outer contour followed by alternating scan axes in square cells. Side length must be a whole multiple of cell size. |
| Shapes | Rectangular, circle, ring, triangle, polygon, rounded rectangle or ellipse with hatching or concentric paths. Optional contour and selectable origin. |
| Text | Single-line or filled Latin and Cyrillic lettering, numbers and symbols. The optional reference outline is for preview only. |

## Circular interpolation

Open **Machine → Circular interpolation**. The application remembers the choice in the browser. Changing the setting clears generated jobs. Return to **Shapes** and generate again.

| Setting | Output |
| --- | --- |
| **Linear segments (G1)** · default | Approximates curves with straight moves. Use this setting if controller support is uncertain. |
| **Circular arcs (G2/G3)** | Choose clockwise (G2) or counterclockwise (G3). A circle uses two semicircles. A rounded rectangle uses quarter-circle corners and straight sides. |

Arc mode applies to contours and concentric passes for circles, rings and rounded rectangles. Hatch strokes, transitions between concentric passes, ellipses, polygons, text, grids and plain rectangles remain linear. A hatch-only job with the contour disabled has no circular passes.

**Controller requirements** include support for the XY plane (G17), absolute endpoints (G90), and I/J offsets measured from the start of each arc (G91.1). Programs containing arcs select those modes after the header. Custom footers must account for those settings. Verify direction, coordinates and clearance with emission disabled before using a new profile.

## Machine settings and verification

- **Program number** defaults to **Never**. **Always** inserts an O-number such as O0001 after an initial percent sign, or at the beginning otherwise. Do not duplicate it in a custom header.
- **Dwell format** defaults to seconds. Enter waiting times in seconds for all formats. A five-second pause can be written as `G4 P5`, `G4 P5.`, `G4 P5.0` or `G4 P5000` (milliseconds). A half-second pause emits `G4 P0.5` in the three seconds formats or `G4 P500` in milliseconds. Verify the controller’s interpretation of integer and decimal P values before use.
- **Laser commands** use M5 for off and M3 for on. The generator controls these transitions. Remove M3 and M4 from custom headers and footers. Check existing saved profiles after upgrading.
- **Line limit** asks for confirmation based on the generated program, including positioning and switching commands. The default is 10,000 lines. A separate one-million-line guard limits very large jobs.
- **Estimates** use the programmed feed, configured rapid speed and dwell times. Rapid speed affects the estimated duration only. For example, 100 mm of rapid travel at 3,000 mm/min adds two seconds. Acceleration, controller delays and machine-specific behavior are excluded. Settings and presets use browser storage when available.

**Before operating equipment**, have a qualified operator check units, coordinate mode, origin, axis limits, feed, dwell and laser switching against the controller manual. The default header sets the current position as X0 Y0 using G92. The preview handles a limited subset of G-code and cannot validate arbitrary machine commands. Verify the program with laser emission disabled under the machine's approved procedures.

## Development

The editable sources and [technical notes](src/README.md) are in `src/`. Building the HTML file requires Node.js 16 or newer and no third-party packages. Run these commands from the repository root.

```sh
node build.js
node build.js --check
```

Version 2.0.0 is a JavaScript rewrite of the original C++/CLI Windows application. The grid uses full initial strokes and calculates each position directly from its index. For reproducibility, retain the exact software release, profile and exported program used in each experiment.

## Authorship and citation

Mohammad Alshah developed the original application and workflow. AI assistance generated the initial stroke font definitions and template runtime. AI assistance also supported implementation and documentation of the JavaScript version.

Please cite the release used in your work. See [CITATION.cff](CITATION.cff) and [Zenodo metadata](.zenodo.json).

Copyright © 2024–2026 Mohammad Alshah. Released under the [MIT License](LICENSE).

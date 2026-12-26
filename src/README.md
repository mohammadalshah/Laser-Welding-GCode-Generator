# G-Code Generator v2.0.0 — Developer guide

Edit the files in `src/`. From the project root, run the following commands with Node.js 16 or newer. No additional packages are required.

```sh
node build.js
node build.js --check
```

The first command rebuilds `G-Code Generator.html`. The second checks that it matches the source.

## Source map

| Path | Purpose |
| --- | --- |
| `index.html` | Page template and module order |
| `core/` | G-code generation, machine settings, input validation and time estimates |
| `tabs/` | Shape geometry, hatch patterns, text layout and stroke fonts |
| `ui/` | Interface, English and Russian translations, and animated preview |

The build combines modules in a shared scope. Keep top-level names unique.

## Toolpaths

G1 is the default. Optional G2/G3 arcs handle circular contours, concentric passes and rounded corners. The preview uses arc length for time estimates. See the [main README](../README.md) for controller requirements and safety checks.

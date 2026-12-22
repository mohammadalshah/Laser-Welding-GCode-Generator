# G-Code Generator v1.0.0

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25544595.svg)](https://doi.org/10.5281/zenodo.25544595)

Generate and preview laser melting paths for a laser welding machine in millimetres using absolute coordinates.

G-Code Generator was developed as a tool in a PhD research to help plan laser melting experiments. The Windows application generates G-code, displays an animated track preview, and saves the program as a .tap or .txt file.

## Choose a pattern

- **Square grid** divides a 15 × 15 mm area into nine 5 × 5 mm squares. Set the laser travel speed, track overlap, and waiting time between squares.
- **Small Shape** generates a square or rectangle. Set the length, width, travel speed, and overlap, then select right-to-left or top-to-bottom scanning.

Enter distances in millimetres, speed in millimetres per minute, and waiting time in seconds. Select **G-Code** to generate the program, **Animate** to inspect the path, and **Save** to export it.

## Build on Windows

Install Visual Studio 2022 with Desktop development with C++, MSVC v143, C++/CLI support for v143, a Windows SDK, and the .NET Framework 4.7.2 targeting pack. Open GCodeGenerator.sln, select Release and x64, and build the solution.

## Before using a machine

The preview shows the path and cannot verify controller behaviour or laser safety. Have a qualified operator check the exported program against the controller manual, including units, work origin, travel limits, dwell timing, and laser on/off commands. Verify the path with laser emission disabled under the machine's approved procedures.

## Check the build

Press **Ctrl+F5** to launch the application. Try both patterns, preview each path and save the results to temporary files. Open the files in a text editor and compare them with the displayed G-code. These checks require no machine connection.

## License

Copyright © 2024–2026 Mohammad Alshah. Released under the [MIT License](LICENSE).

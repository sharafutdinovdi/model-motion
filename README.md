<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
    <img alt="Model Motion icon" src="docs/assets/logo.svg" width="84">
  </picture>
</p>

<h1 align="center">Model Motion</h1>

<p align="center">Turn a Revit, IFC or Navisworks model into a short MP4 video in your browser.</p>

<p align="center">
  <a href="https://sharafutdinov.online/products/model-motion"><b>Open Model Motion</b></a> &nbsp;|&nbsp;
  <a href="https://sharafutdinovdi.github.io/model-motion/">Documentation</a> &nbsp;|&nbsp;
  <a href="https://github.com/sharafutdinovdi/model-motion/issues/new/choose">Report a problem</a>
</p>

<p align="center">
  <a href="https://sharafutdinov.online/products/model-motion">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/model.webp">
      <img alt="A house model turns once around on a white background" src=".github/orbit.gif" width="640">
    </picture>
  </a>
</p>

Use the video in a BIM model presentation, a message to a client or a post, when a screenshot does not say enough.
Model Motion is free. There is no account and nothing to install.

## What it does

1. Open an RVT, IFC or NWC file.
2. Choose a view and a motion:
   - **Orbit:** the camera goes around the complete model once.
   - **Build:** the camera goes around while the model rises floor by floor: structure, then architecture, then MEP.
   - **Floors:** the camera stands still and the floors come one after another.
3. Set the scale and a speed from 0.5x to 2x, and save the video.

The video is an MP4 in 1920x1080. It is 20 seconds long at normal speed.
Use the current Chrome, Edge or Safari on a computer.

## Files

- **RVT:** tested with files saved in Revit 2022 to 2026.
- **IFC:** IFC2x3, IFC4 and IFC4x3.
- **NWC:** Navisworks cache files. NWD is not supported.

A view from an RVT gives its camera only, so categories hidden in Revit still show.
To show exactly what a view shows, [export it to IFC or NWC](https://sharafutdinovdi.github.io/model-motion/exact-view/).

## Documentation

- [Start](https://sharafutdinovdi.github.io/model-motion/): three steps, motions, speed and saving
- [Files](https://sharafutdinovdi.github.io/model-motion/files/): formats, versions and large models
- [Get the exact view](https://sharafutdinovdi.github.io/model-motion/exact-view/): export a Revit view to IFC or NWC
- [Privacy](https://sharafutdinovdi.github.io/model-motion/privacy/): what stays on your computer and what the website counts
- [Problems](https://sharafutdinovdi.github.io/model-motion/problems/): messages, missing elements and browser needs

## Privacy

The browser reads the file on your computer. The model is not uploaded or stored.

## Bug reports and ideas

[Open an issue](https://github.com/sharafutdinovdi/model-motion/issues/new/choose) with the format and size of the file, the program version, your browser and what happened.

> [!WARNING]
> Issues are public. Never attach a client model, a link to it or a picture of it.

Report vulnerabilities privately, see [SECURITY.md](SECURITY.md).

## About this repository

It has the documentation and the issue tracker of Model Motion. The source code of the tool is not published.
The tool uses [open-source libraries](https://sharafutdinov.online/model-motion/THIRD-PARTY-NOTICES.txt).

The text of the documentation is under [CC BY 4.0](LICENSE).
The license does not cover the Model Motion name and icon or the pictures of the sample model, which belongs to Autodesk.

## Trademarks

Autodesk, Revit and Navisworks are registered trademarks or trademarks of Autodesk, Inc., and/or its subsidiaries and/or affiliates in the USA and/or other countries. Model Motion is an independent project and is not affiliated with or endorsed by Autodesk.

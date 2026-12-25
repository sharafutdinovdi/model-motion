---
title: "Model does not open or elements are missing: Model Motion"
description: "What to do when an RVT, IFC or NWC file does not open, elements are missing, the model is too large or the browser cannot save the Revit animation."
---

# Something does not work

If an RVT does not open or looks wrong, export the 3D view from Revit to IFC and open that file.
[Get the exact view](exact-view.md) has the steps.

## The file does not open

| Message | What to do |
| --- | --- |
| This file version is not supported | Compare it with the [tested versions](files.md). Export the view to IFC. |
| This is not a Revit, IFC or Navisworks model | The content is another format, whatever the file is called. Choose an RVT, IFC or NWC. |
| The browser could not read the file from the disk | The file may be in a cloud folder and not on this computer. Download it first, then open it again. |
| The file is damaged or incomplete | It may not have been copied or downloaded completely. Export or copy it again. |
| There is nothing to show in this file | The file has no visible 3D geometry, for example only drawings or only links. Open the linked file itself, or export a 3D view that has elements in it. |
| The model is too large for this browser | Close other tabs. If it does not help, [open a smaller part](files.md#my-file-is-large). An RVT or IFC over 1 GB and an NWC over 200 MB are always refused. |
| Model Motion could not open this file | The file itself may be fine. Export the view to IFC and open that file. You can also [report the problem](https://github.com/sharafutdinovdi/model-motion/issues/new/choose) without attaching the model. |
| This format is not available right now | Check the connection and reload the page. |

## Elements are missing

- **Rooms, spaces, areas, masses, planting and entourage** are always hidden.
- **Links** are separate files. See [Are linked models shown?](files.md#are-linked-models-shown)
- **A small part of an RVT can be missing.** Most elements are read, but some with unusual shapes are not. Model Motion leaves them out and does not draw a box in their place. If something important is missing, export the view to IFC or NWC.
- **An IFC or NWC has only what was exported.** Check what the view in Revit hides.

## There are too many elements

An RVT also shows the categories that are hidden in the view. [Export the view](exact-view.md) to show only its elements.

## The video cannot be saved

- **This browser cannot save MP4 video:** use the current Chrome, Edge or Safari.
- **The video was not saved:** check the free space on the disk and save again.
- **Do not close the page** while the video is being saved.

## What browser and computer do I need?

You need a computer with the current Chrome, Edge or Safari.
On a phone, on a tablet and in a very narrow window the page shows a note instead of the tool.

- **The 3D view could not start:** turn on hardware acceleration in the browser settings and open the file again.
- **The browser stopped the 3D view:** the graphics card ran out of memory or was reset. Close other tabs and open the file again.

A large model needs more memory: up to about 2.5 GB in the browser for an RVT of about 450 MB.

## Report a problem

[Open an issue on GitHub](https://github.com/sharafutdinovdi/model-motion/issues/new/choose).
Write the format and size of the file, the program version that made it, your browser and what happened.

!!! danger "Never attach a client model"

    Issues are public, and everybody can download what is in them.
    Do not attach the model, a link to it or a picture of it, and remove project and client names.

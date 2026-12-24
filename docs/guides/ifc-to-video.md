---
title: "How to turn an IFC file into a video"
description: "Open an IFC file in the browser, choose a motion and save an MP4. Works with IFC2x3, IFC4 and IFC4x3, without an account, an upload or a BIM program."
image: assets/guides/orbit-frames.webp
---

# How do I turn an IFC file into a video?

Open the IFC in [Model Motion](https://sharafutdinov.online/products/model-motion), choose a motion and click **Save video**. You get an MP4.
You do not need the program that made the IFC, and the file stays on your computer.

![Four frames of a video in which the camera goes around a school building](../assets/guides/orbit-frames.webp){ width="1280" height="720" }

Four frames of the motion Orbit. The building is a sample model from Autodesk, opened here as an RVT.

## Steps

1. Open [Model Motion](https://sharafutdinov.online/products/model-motion) in the current Chrome, Edge or Safari on a computer.
2. Click **Choose file** and select the `.ifc` file.
3. Choose the **View**: Isometric, Front or Top. Drag the model for any other angle.
4. Choose the **Motion**:
    - **Orbit:** the camera goes around the complete model.
    - **Build:** the camera goes around while the model rises floor by floor.
    - **Floors:** the camera stands still and the floors come one after another.
5. Set the scale and the speed, and click **Save video**.

The video is 1920x1080 without sound, and 20 seconds long at 1x.

## Which IFC files work?

- **Versions:** IFC2x3, IFC4 and IFC4x3.
- **Size:** up to 1 GB. Tested up to about 150 MB. A large file needs a lot of memory.
- **Packed files:** an `.ifczip` does not open. Unpack it and open the `.ifc` inside.
- **Several disciplines:** one file at a time. To show architecture and MEP together, export them into one IFC.

Rooms, spaces and planting are always hidden.

## The floors are not in the right order

Build and Floors use the storeys of the IFC. If the file has none, Build goes from bottom to top, and Floors divides the height into equal parts.
If elements appear with the wrong floor, check their storey in the program that made the file and export the IFC again.

## I have a Revit file. Do I need an IFC?

No, an RVT opens directly. An IFC is better when the video must show only what is visible in a Revit view.
[Get the exact view](../exact-view.md) has the export settings.

## Next

- [Make a building appear floor by floor](construction-sequence-animation.md)
- [Make a video from an NWC](navisworks-to-video.md)
- [Make videos of a whole folder of IFC files](ai-agents.md)

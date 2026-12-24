---
title: "How to make a video of a Revit model"
description: "Make a video of a Revit model in the browser: open the RVT, choose a view and a motion, save an MP4. When the Revit Walkthrough export is the better way."
image: assets/guides/player.webp
---

# How do I make a video of a Revit model?

For a short video of the whole building from outside, open the RVT in [Model Motion](https://sharafutdinov.online/products/model-motion) and save an MP4. You do not need Revit for it.
To walk through the building on your own camera path, use the Walkthrough in Revit.

![Model Motion with a Revit model of a house, the list of views, three motions, scale, speed and the Save video button](../assets/guides/player.webp){ width="1225" height="492" }

The model in the picture is the sample house that Autodesk makes for Revit.

## Make the video from the RVT

1. Open [Model Motion](https://sharafutdinov.online/products/model-motion) in the current Chrome, Edge or Safari on a computer.
2. Click **Choose file** and select the RVT. It is not uploaded.
3. Choose a **View**. The list has the 3D views saved in the project.
4. Choose a **Motion**: **Orbit** goes around the building, **Build** lets it rise while the camera turns, **Floors** adds one floor after another.
5. Drag the model for another angle, and set the scale and the speed.
6. Click **Save video** and keep the page open until the video is ready.

The result is an MP4 in 1920x1080 without sound. It is 20 seconds long at 1x and 10 seconds at 2x.

## What to know before you start

- **Hidden elements still show.** The tool takes the camera of a Revit view, but not its hidden categories, filters or section box. To show only what the view shows, [export the view to IFC or NWC](../exact-view.md).
- **Linked models are not loaded.** See [Are linked models shown?](../files.md#are-linked-models-shown)
- **Colors are plain.** There are no material textures and no rendered light. The background is white.
- **Versions:** tested with files saved in Revit 2022 to 2026. An RVT can have up to 1 GB.

## When is the Revit Walkthrough better?

Use it when the video has to show:

- your own camera path, for example from the street to the entrance;
- rooms from inside;
- materials and light, with **Rendering** as the visual style.

First [create the walkthrough](https://help.autodesk.com/cloudhelp/2027/ENU/Revit-DocumentPresent/files/GUID-79898421-FFB9-44C3-8A06-1084B8A99DC5.htm): you place the camera positions along a path. Then export it:

1. Open the walkthrough view.
2. Click **File > Export > Images and Animations > Walkthrough**.
3. Choose the frames, the frames per second, the visual style and the size, and click **OK**.
4. Choose AVI for a video or an image format for single frames, and click **Save**.
5. For an AVI, select a video compressor.

Autodesk help for Revit 2027: [Export a Walkthrough](https://help.autodesk.com/cloudhelp/2027/ENU/Revit-DocumentPresent/files/GUID-9BC8682E-BC27-46DA-BB9A-CCB1090352F8.htm).

## Next

- [Put a rotating Revit model into PowerPoint or LinkedIn](revit-turntable-animation.md)
- [Show the building floor by floor](construction-sequence-animation.md)
- [Make videos of many models with an AI agent](ai-agents.md)

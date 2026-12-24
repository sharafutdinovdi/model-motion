---
title: "How to make a video from Navisworks: NWC, NWD, NWF"
description: "An NWC opens in the browser and becomes an MP4. An NWD or NWF does not: what to open instead, and when Navisworks Animator or TimeLiner is better."
image: assets/guides/build.webp
---

# How do I make a video from a Navisworks file?

If you have an NWC, open it in [Model Motion](https://sharafutdinov.online/products/model-motion) and save an MP4. You do not need Navisworks for it.
An NWD or NWF does not open there: use the model that it was made from, or export the animation in Navisworks.

![Four frames in which a school building rises floor by floor while the camera turns](../assets/guides/build.webp){ width="1280" height="720" }

Four frames of the motion Build. The building is a sample model from Autodesk, opened here as an RVT.

## NWC to video

1. Open [Model Motion](https://sharafutdinov.online/products/model-motion) in the current Chrome, Edge or Safari on a computer.
2. Click **Choose file** and select the `.nwc` file. It is not uploaded.
3. Choose a **View**. The list has the viewpoints saved in the file, or Isometric, Front and Top.
4. Choose **Orbit**, **Build** or **Floors**, and click **Save video**.

An NWC can have up to 200 MB. One file opens at a time, so models from several NWC files do not come together in one video.

## What do I do with an NWD or NWF?

| File | What is in it | What to open |
| --- | --- | --- |
| **NWC** | A cache of one model | The file itself |
| **NWF** | Links to the original files, without geometry | One of the original files as RVT or IFC, or its NWC |
| **NWD** | The geometry of all models in one file | The RVT, IFC or NWC that it was made from. Ask the sender for it |

**Where is the NWC?** By default, Navisworks saves it next to the original file and with the same name when it opens that file.
From Revit you can also [export an NWC](../exact-view.md#export-the-view-to-nwc) of a 3D view.

If you only have the NWD, make the video in Navisworks.

Autodesk help for Navisworks 2027: [Native File Formats](https://help.autodesk.com/cloudhelp/2027/ENU/Navisworks/files/GUID-C6936A0B-1597-4880-83F9-7041894A4204.htm).

## When are Animator and TimeLiner better?

- **Animator:** objects have to move, for example a crane or a door.
- **TimeLiner:** the video has to follow the dates of a schedule.
- **Viewpoint animation:** you need your own camera path, or the complete federated model.

To export one of them:

1. Click **Animation > Export > Export Animation**.
2. As the **Source** choose **Current Animator Scene**, **TimeLiner Simulation** or **Current Animation**.
3. Choose the format **Windows AVI** or a series of images, set the size and the frames per second, and click **OK**.

Autodesk help for Navisworks 2027: [Export Images and Animations](https://help.autodesk.com/cloudhelp/2027/ENU/Navisworks/files/GUID-9FCF9AA7-07FD-42B1-B483-AF543B0E73C6.htm) and [TimeLiner Workflow](https://help.autodesk.com/cloudhelp/2027/ENU/Navisworks-Timeliner/files/GUID-96D92B8A-CD9D-4E25-A549-0EB2BF15B5CE.htm).

Model Motion does not read any of these animations from an NWC. It makes its own motion.

## Next

- [Construction sequence without a schedule](construction-sequence-animation.md)
- [Turn an IFC into a video](ifc-to-video.md)

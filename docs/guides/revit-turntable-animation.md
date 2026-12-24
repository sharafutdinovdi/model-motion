---
title: "How to make a turntable animation of a Revit model"
description: "Make a rotating 3D model from Revit: one 360 degree turn as an MP4. Then add it to PowerPoint, play it automatically in a loop, or post it on LinkedIn."
image: assets/model.webp
---

# How do I make a rotating 3D model from Revit?

Open the RVT in [Model Motion](https://sharafutdinov.online/products/model-motion), keep the motion **Orbit** and save the video.
The camera makes one full turn of 360 degrees, and the end fits the start, so the MP4 can repeat without a jump.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../../assets/model.webp">
  <img src="../../assets/orbit.webp" width="800" height="500" alt="A house model turns once around on a white background">
</picture>

This is Orbit on the sample house from Autodesk.

## Make the turntable

1. Open [Model Motion](https://sharafutdinov.online/products/model-motion) and choose the RVT. An IFC or NWC works too.
2. Choose the **View** that the turn starts from, or drag the model to your angle.
3. Keep **Orbit**.
4. Set the **Speed**: 1x makes a turn of 20 seconds, 2x of 10 seconds.
5. Click **Save video**.

## Put it into PowerPoint

1. Select the slide and click **Insert > Video > This Device**.
2. Choose the MP4 and click **Insert**. The video becomes a part of the presentation.
3. Select the video and open the **Playback** tab.
4. Set **Start** to **Automatically**.
5. Select **Loop until Stopped** in the **Video Options** group.

These are the names in PowerPoint for Windows. The video has a white background, so it looks best on a white slide.

Microsoft help: [Insert a video](https://support.microsoft.com/en-us/powerpoint/insert-and-play-a-video-file-from-your-computer), [Play it automatically](https://support.microsoft.com/en-us/powerpoint/play-a-video-automatically-in-a-slide-show) and [Loop until Stopped](https://learn.microsoft.com/en-us/previous-versions/troubleshoot/microsoft-365/microsoft-365-apps/powerpoint/cannot-use-videos-as-slide-backgrounds).

## Post it on LinkedIn

1. Click **Video** in the share box at the top of the LinkedIn homepage.
2. Click **Upload from computer** and choose the MP4.
3. Click **Next**, write the text and click **Post**.

The length, the frame rate and the 1920x1080 picture are within the [limits of LinkedIn](https://www.linkedin.com/help/linkedin/answer/a7174587).
Check that you may show the model in public before you post it.

## Limits

- The camera goes around the whole model. It cannot turn around one element or a room.
- The turn is always one full circle in one direction.
- The background is white and cannot be transparent.
- Elements hidden in the Revit view still show in an RVT. [Get the exact view](../exact-view.md) has the way around it.

## Next

- [All about a video of a Revit model](revit-model-to-video.md), also when a Walkthrough is better
- [Let the building rise while the camera turns](construction-sequence-animation.md)

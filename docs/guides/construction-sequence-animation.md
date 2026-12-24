---
title: "Construction sequence animation without a schedule"
description: "Make a building appear floor by floor from an RVT, IFC or NWC and save an MP4. It is a visual effect, not a 4D schedule: when you need TimeLiner instead."
image: assets/guides/floors.webp
---

# How do I make a building appear floor by floor?

Open the model in [Model Motion](https://sharafutdinov.online/products/model-motion), choose the motion **Floors** or **Build** and save the MP4. You need no schedule and no phases.
It is a visual effect and not a 4D schedule: the order comes from the levels of the model, not from dates.

![Four frames in which a house appears from the lowest floor to the roof](../assets/guides/floors.webp){ width="1280" height="720" }

Four frames of Floors. The model is the sample house from Autodesk.

## Steps

1. Open [Model Motion](https://sharafutdinov.online/products/model-motion) and choose an RVT, IFC or NWC.
2. Choose the motion:
    - **Floors:** the camera stands still. The floors come one after another from bottom to top, with a short pause between them.
    - **Build:** the camera goes around once while the model rises. On each floor structure comes first, then architecture, then MEP.
3. Choose the view or drag the model until you see the most important side.
4. Set the speed. At 0.5x the video is 40 seconds long, which leaves more time for each floor.
5. Click **Save video**.

Both motions end with the complete model.

## Floors or Build?

- Choose **Floors** to explain what is on each floor. Nothing else moves.
- Choose **Build** for the start of a presentation, when the building should come together.

## What decides the order?

- **The levels of the model.** An element appears with its floor. If a file has no levels, Build goes from bottom to top, and Floors divides the height into equal parts.
- **The category, only in Build.** Structure, architecture and MEP follow each other on each floor.

You cannot change the order, stop at a date or show the site, the crane or temporary works in their own steps.

## When do I need a real 4D simulation?

Use a 4D tool when the video has to answer "What is built on this date?".

In Navisworks, TimeLiner connects tasks with a start and an end date to the objects of the model. The tasks can come from Microsoft Project.
It then exports the simulation as an AVI. See the [TimeLiner Workflow](https://help.autodesk.com/cloudhelp/2027/ENU/Navisworks-Timeliner/files/GUID-96D92B8A-CD9D-4E25-A549-0EB2BF15B5CE.htm) in the Autodesk help.

When you show the video, say that it does not show the real order of the works. It is easy to take it for a schedule.

## Next

- [Make a video of a Revit model](revit-model-to-video.md)
- [Export an animation from Navisworks](navisworks-to-video.md#when-are-animator-and-timeliner-better)

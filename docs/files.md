---
title: "RVT, IFC and NWC to video: files that Model Motion opens"
description: "Turn an RVT, IFC or NWC file into a video. Tested Revit versions, file size, what to do with a large model, and why it is not a Navisworks animation export."
---

# Which files can I open?

Model Motion opens RVT, IFC and NWC files, one file at a time.

| File | Versions | Views in the list |
| --- | --- | --- |
| **RVT** (Revit project) | Tested with files saved in Revit 2022 to 2026 | 3D views saved in the project, or Isometric, Front and Top |
| **IFC** | IFC2x3, IFC4 and IFC4x3 | Isometric, Front and Top |
| **NWC** (Navisworks cache) | Made by a Navisworks exporter | Views saved in the file, or Isometric, Front and Top |

If the version does not fit, the tool says **This file version is not supported**. Export the view to IFC and open that file.

## RVT, IFC or NWC?

- Take the **RVT** for a quick start. You need no export, and your 3D views are in the list.
- Take an **IFC** or **NWC** when the video must show only what is visible in a Revit view. See [Get the exact view](exact-view.md).
- Take an **IFC** when the model comes from another program than Revit.

An IFC viewer shows the model. Model Motion also saves it as a video.

## My file is large

Try it first. In tests, RVT files up to about 450 MB opened in 3 to 20 seconds on a fast Mac.
The browser needed up to about 2.5 GB of memory for them. IFC files were tested up to about 150 MB.
An RVT or IFC over 1 GB and an NWC over 200 MB are refused at once.

If the tool says **The model is too large for this browser**:

1. Close other tabs and open the file again.
2. In Revit, make a 3D view with only the parts that the video needs. For an outside view you can hide furniture, MEP and reinforcement.
3. [Export that view](exact-view.md) to IFC or NWC and open the new file.

## What about NWD and NWF?

They are not supported. An NWD is a published Navisworks model, and an NWF only refers to other files.
Open the RVT, IFC or NWC that the NWD was made from. See [Make a video from Navisworks files](guides/navisworks-to-video.md).

## Are linked models shown?

Not from an RVT. Links are separate files, and Model Motion does not load them.
Open the linked file itself, or include the links in the export to have them in one video:

- **IFC:** set **Linked Files** on the **Additional Content** tab to one of the options that export them into the same project or site.
- **NWC:** turn on **Convert Linked Files** in the exporter settings. It is off by default.

## Can it export a Navisworks animation?

No. Model Motion makes its own motion and does not read Animator scenes or TimeLiner.
To export those, use Navisworks itself.

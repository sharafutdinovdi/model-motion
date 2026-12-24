---
title: "Revit model video of an exact 3D view: Model Motion"
description: "Show only what a Revit 3D view shows. Export the view to IFC or NWC with the right setting, then open it in Model Motion and save your Revit animation."
---

# How do I show exactly what my Revit view shows?

Export the view from Revit to IFC or NWC, and open that file instead of the RVT.

From an RVT, Model Motion takes only the camera of a view: where you look from and in which direction.
It does not apply hidden categories, filters or the section box, so elements hidden in Revit still show.
An IFC or NWC made from the view has only the elements that you export.

| You open | Camera of the Revit view | Only the visible elements |
| --- | --- | --- |
| RVT | Yes | No |
| IFC of the view | No, drag the model to the angle you want | Yes |
| NWC of the view | If the view is saved in the file | Yes |

## Export the view to IFC

1. In Revit, open the 3D view and hide what the video must not show.
2. Click **File > Export > IFC** and choose the file name.
3. Choose **In-Session Setup** and click **Modify setup**. The built-in setups cannot be changed.
4. On the **Additional Content** tab select `Export only elements visible in view`.
5. Click **OK**, then **Export**.

Elements outside the crop region are exported too. Hide them in the view if you do not want them.
Elements hidden with **Temporary Hide/Isolate** are not exported.

Autodesk help for Revit 2027: [Export a Model to IFC](https://help.autodesk.com/cloudhelp/2027/ENU/Revit-DocumentPresent/files/GUID-14037C31-EBAD-41A8-9099-E6DD65BB626E.htm) and [Additional Content Tab](https://help.autodesk.com/cloudhelp/2027/ENU/Revit-DocumentPresent/files/GUID-01CB065D-ED54-4897-A648-E74DBB7F7F2E.htm).

## Export the view to NWC

You need the Navisworks exporter for your Revit version. It comes with Navisworks, and Autodesk also has it as a [separate download](https://www.autodesk.com/products/navisworks/3d-viewers).

1. In Revit, open the 3D view and hide what the video must not show.
2. Click **Add-Ins > External Tools > Autodesk Navisworks**.
3. Click **Autodesk Navisworks Settings**, then open **File Exporters > Revit**.
4. Set **Export** to `Current view` and click **OK**.
5. Enter the file name and click **Save**.

The setting stays for your next exports. Change it back when you need the entire project.

Autodesk help for Navisworks 2027: [Revit File Exporter](https://help.autodesk.com/cloudhelp/2027/ENU/Navisworks/files/GUID-5333FF56-F194-4CAE-916C-F37EAA50B661.htm) and [Revit Page](https://help.autodesk.com/cloudhelp/2027/ENU/Navisworks/files/GUID-8DC715D6-7801-41E6-9CA0-8C5EF7D5D854.htm).

## Some elements are always hidden

Model Motion never shows rooms, spaces, areas, masses, planting and entourage, also when the view in Revit shows them.

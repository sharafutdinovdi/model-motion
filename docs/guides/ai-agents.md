---
title: "How to make model videos with ChatGPT, Codex or Claude"
description: "Give an AI agent one command and it makes an MP4 of every Revit, IFC and NWC model in a folder. The prompt, permissions, output, exit codes and privacy."
image: assets/guides/two-models.webp
---

# How do I make videos of many models with an AI agent?

Give the prompt below to an agent that can run commands on your computer, for example Codex or Claude Code.
It runs one command, `npx -y model-motion`, which makes an MP4 of every RVT, IFC and NWC model in a folder.

![The first frames of two videos: a house and a school building](../assets/guides/two-models.webp){ width="1280" height="360" }

Frames of two videos that the command made from one folder. The models are samples from Autodesk.

## The prompt

Change the two folders and paste it:

```text
Make a turntable video of every Revit, IFC and NWC model in the folder ./models and put the videos into ./videos.
Use this command: npx -y model-motion ./models --out ./videos --json
It starts the Chrome or Edge on this computer and opens https://sharafutdinov.online. The models stay on this computer.
Run it in the background if there are many models. Then tell me which videos are ready and what to do about the models that failed.
```

You can also run the command yourself:

```sh
npx -y model-motion ./models --out ./videos
```

**You need** [Node.js](https://nodejs.org) 20.19 or newer, Chrome or Edge, and the internet. There is no account and no key.

## What the agent does

1. It asks you for permission if its settings need that. The command starts the installed browser and opens `sharafutdinov.online`.
2. The command opens the free [Model Motion](https://sharafutdinov.online/products/model-motion) page without a window. It gives it one model after another and saves the videos.
3. The agent reads the result and tells you which models failed and what to do.

**For agents in a sandbox:** ask once for permission to run the command outside the sandbox.
A folder of large models can take longer than the time limit of one command, so run it in the background.
If it was stopped, run it again: videos that are ready are skipped.

## Choose the motion, view and speed

Say it in your own words in the prompt. The agent adds the option:

| Option | What it does |
| --- | --- |
| `--motion orbit` | The camera goes around the complete model. This is the default |
| `--motion build` | The same, while the model rises floor by floor |
| `--motion floors` | The camera stands still and the floors come one after another |
| `--view <name>` | View to start from. Default: `{3D}` if the file has it, otherwise the first view |
| `--list-views` | Prints the views of each file and makes no video |
| `--speed 0.5`, `1`, `1.5` or `2` | Default: 1, a video of 20 seconds. 2 makes 10 seconds |
| `--scale <percent>` | Size of the model, from 40 to 286. Default: 100, the model fits |
| `--angle <degrees>` | Turns the start of the camera, from -360 to 360. Default: 0 |
| `--recursive` | Also looks in the folders inside the folder |
| `--overwrite` | Replaces videos that exist. Without it these models are skipped |
| `--timeout <seconds>` | Longest time for one model. Default: 900 |

`npx -y model-motion --help` prints all options. You can give files instead of a folder.

## What comes out

Each video is an MP4 in 1920x1080 with the name of its model: `tower.rvt` becomes `tower.mp4`.
If two models have the same name, the extension stays: `tower.rvt.mp4` and `tower.ifc.mp4`.
Hidden files and Revit backups such as `name.0001.rvt` are left out.

With `--json` the command prints one object per model to stdout, and a summary as the last line. Progress and errors go to stderr.

```json
{"file":"/work/models/tower.rvt","status":"saved","video":"/work/videos/tower.mp4","view":"{3D}","seconds":20,"bytes":8123456,"views":["{3D}","Roof"],"elapsedSeconds":14.2}
{"summary":{"saved":1,"listed":0,"skipped":0,"failed":0,"elapsedSeconds":16.9,"exitCode":0}}
```

- `file` and `video` are full paths.
- `status` is `saved`, `skipped`, `failed` or, with `--list-views`, `listed`.
- A failed model has an `error` with `code`, `message` and `hint`. The hint says what to do next.
- `seconds` is the length of the video, `elapsedSeconds` the time that the work took.

| Exit code | Meaning |
| --- | --- |
| 0 | All fine. Skipped models count as fine |
| 1 | Some models failed. The others are ready |
| 2 | Wrong usage, for example an unknown option or a folder without models |
| 3 | No usable browser, a sandbox that does not let it start, or the site cannot be reached. Also when the browser and the page are not ready after 90 seconds. The run stops |
| 130 | Stopped with Ctrl+C |
| 141 | The program that read the output has ended |

## Do the models stay on my computer?

Yes. The browser on your computer reads the models and makes the videos there.
The command blocks these requests of the page:

- all requests to other websites and all WebSocket connections;
- requests to `sharafutdinov.online` that are not a plain GET or that have a body, so also uploads;
- the visit statistics of the site.

The page still loads its own files from `sharafutdinov.online`. The browser program itself can make requests of its own, for example to look up addresses.
The command uses a new, empty browser profile and deletes it at the end. Your own profile is not touched.

**The agent sees names.** It reads the output of the command, so the full paths of the files and the names of the views go to the AI service behind it. A full path can also have your user name in it.
If these names are confidential, change them first or run the command yourself.
The command does not give the agent the model, but the agent can open any file that you let it read.

## Can ChatGPT use the open page?

Yes, in the built-in browser of the ChatGPT desktop app, if your account and model have site tools. It is good for one model:

1. Open [Model Motion](https://sharafutdinov.online/products/model-motion) in the built-in browser.
2. Choose the file yourself. ChatGPT cannot do this step with the tools of the page.
3. Ask, for example: "Show the building floor by floor at half speed and save the video."

The page has three tools: `get-model-motion-state`, `set-video-options` and `save-model-video`.
They give ChatGPT the name and size of the file, the names of the views and the settings, but not the model.
An agent that looks at the page itself also sees the model on the screen.

OpenAI help: [Using site tools in the ChatGPT desktop app](https://help.openai.com/en/articles/20001423-using-site-tools-in-the-chatgpt-desktop-app).

## Limits

- An RVT or IFC can have up to 1 GB, an NWC up to 200 MB. NWD and NWF do not open: see [what to open instead](navisworks-to-video.md#what-do-i-do-with-an-nwd-or-nwf).
- A view of an RVT gives its camera only. Hidden categories, filters and the section box have no effect. To show only what a view shows, [export it to IFC or NWC](../exact-view.md).
- Links in an RVT are not loaded. See [Files](../files.md#are-linked-models-shown).
- All models of one run get the same settings. Run the command again for other files with other settings.

If a model fails and the hint does not help, see [Problems](../problems.md).

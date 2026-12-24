# model-motion

Turns Revit (RVT), IFC and Navisworks (NWC) models into MP4 videos from the command line, one model or a whole folder.
It drives the free [Model Motion](https://sharafutdinov.online/products/model-motion) page in the Chrome or Edge on your computer, and the models are not uploaded.

```sh
npx -y model-motion ./models --out ./videos
```

Each video is 1920x1080 and 20 seconds long: the camera goes around the model once.
You need [Node.js](https://nodejs.org) 20.19 or newer and Chrome or Edge. There is no account.

## With an AI agent

Paste this and change the two folders:

```text
Make a turntable video of every Revit, IFC and NWC model in the folder ./models and put the videos into ./videos.
Use this command: npx -y model-motion ./models --out ./videos --json
It starts the Chrome or Edge on this computer and opens https://sharafutdinov.online. The models stay on this computer.
Run it in the background if there are many models. Then tell me which videos are ready and what to do about the models that failed.
```

**For agents in a sandbox:** the command starts the installed browser and needs access to `sharafutdinov.online`.
Ask once for permission to run it outside the sandbox. It works on one model after another and prints a line after each,
so a folder of large models can take longer than the time limit of one command. If it was stopped, run it again: videos that are ready are skipped.

## Options

```text
npx -y model-motion <files or folders...> [options]
```

| Option | What it does |
| --- | --- |
| `--out <dir>` | Folder for the videos. Default: the current folder |
| `--motion orbit\|build\|floors` | `orbit`: the camera goes around the model (default). `build`: the same while the model rises floor by floor. `floors`: the camera stands still and the floors come one after another |
| `--view <name>` | View to start from. Default: `{3D}` if the file has it, otherwise the first view |
| `--speed 0.5\|1\|1.5\|2` | Default: 1, a video of 20 seconds. 2 makes 10 seconds |
| `--scale <percent>` | Size of the model in the picture, from 40 to 286. Default: 100, the model fits |
| `--angle <degrees>` | Turns the start of the camera around the model, from -360 to 360. Default: 0, the view itself |
| `--recursive` | Also looks in the folders inside a folder |
| `--overwrite` | Replaces videos that exist. Without it these models are skipped |
| `--list-views` | Prints the views of each file and makes no video |
| `--json` | Prints one JSON object per model and a summary |
| `--browser <path>` | Chrome, Edge or another Chromium browser to use |
| `--show` | Shows the browser window |
| `--timeout <seconds>` | Longest time for one model. Default: 900. The start of the browser and the page has the same limit, but never more than 90 |
| `--help`, `--version` | |

From a folder it takes the `.rvt`, `.ifc` and `.nwc` files, sorted by name. Hidden files and Revit backups such as `name.0001.rvt` are left out.

A video has the name of its model: `tower.rvt` becomes `tower.mp4`. If two models have the same name, the extension stays: `tower.rvt.mp4` and `tower.ifc.mp4`.

## Output

Progress and errors go to stderr. Without `--json`, stdout has the paths of the saved videos, one per line.
With `--list-views` it has one line per view: the file, a tab and the name of the view.

With `--json`, stdout has one object per model:

```json
{"file":"/work/models/tower.rvt","status":"saved","video":"/work/videos/tower.mp4","view":"{3D}","seconds":20,"bytes":8123456,"views":["{3D}","Roof"],"elapsedSeconds":14.2}
{"file":"/work/models/old.rvt","status":"failed","elapsedSeconds":0.4,"error":{"code":"corrupt","message":"The file could not be read.","hint":"The file may be damaged, not copied completely, or not an RVT, IFC or NWC. Copy or export it again, then run the command again."}}
```

- `status` is `saved`, `skipped` (the video exists), `failed` or, with `--list-views`, `listed`.
- `seconds` is the length of the video, `elapsedSeconds` the time that the work took.
- `error.hint` says what to do next.

The last line is the summary. Its `error` is set when the whole run stopped:

```json
{"summary":{"saved":1,"listed":0,"skipped":0,"failed":1,"elapsedSeconds":16.9,"exitCode":1}}
```

| Exit code | Meaning |
| --- | --- |
| 0 | All fine. Skipped models count as fine |
| 1 | Some models failed. The others are ready |
| 2 | Wrong usage, for example an unknown option or a folder without models |
| 3 | No usable browser, a sandbox that does not let it start, or the site cannot be reached within 90 seconds. The run stops |
| 130 | Stopped with Ctrl+C |
| 141 | The program that read the output has ended |

## Limits

- RVT and IFC files can have up to 1 GB, NWC files up to 200 MB. Large models need a lot of memory.
- A view of an RVT gives its camera only. Categories that are hidden in the view, its filters and its section box have no effect. To show exactly what a view shows, [export it to IFC or NWC](https://sharafutdinovdi.github.io/model-motion/exact-view/).
- Links in an RVT are not loaded, and NWD files are not supported. See [Files](https://sharafutdinovdi.github.io/model-motion/files/).

## Privacy

The browser reads the models on your computer and makes the videos there. The command blocks these requests of the page:

- all requests to other websites and all WebSocket connections;
- requests to `sharafutdinov.online` that are not a plain GET or that have a body, so also uploads;
- the visit statistics of the site.

The page still loads its own files from `sharafutdinov.online`. The browser program itself can make requests of its own, for example to look up addresses.
The command uses a new, empty browser profile and deletes it at the end. Your own profile is not touched.

The engine of Model Motion is not open source. It is loaded from the site for each run, so the command needs the internet. This launcher is under the [MIT License](LICENSE).

## Problems

[Open an issue](https://github.com/sharafutdinovdi/model-motion/issues/new/choose) with the error text, the format and size of the file and your browser. Issues are public: never attach a client model or a picture of it.

Autodesk, Revit and Navisworks are registered trademarks or trademarks of Autodesk, Inc., and/or its subsidiaries and/or affiliates in the USA and/or other countries. Model Motion is an independent project and is not affiliated with or endorsed by Autodesk.

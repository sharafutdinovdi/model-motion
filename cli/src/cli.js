#!/usr/bin/env node
import { access, constants, mkdir, mkdtemp, readFile, realpath, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { HELP, parse } from "./args.js";
import { CliError, SetupError, UsageError, asCliError } from "./errors.js";
import { exists, findModels, publish, videoNames } from "./files.js";
import { Studio } from "./studio.js";

const SITE = "https://sharafutdinov.online/products/model-motion";

/**
 * @typedef {object} Result One line of --json.
 * @property {string} file
 * @property {"saved" | "listed" | "skipped" | "failed"} status
 * @property {string} [video]
 * @property {number} [seconds] Length of the video
 * @property {number} [bytes]
 * @property {string} [view]
 * @property {string[]} [views]
 * @property {number} [elapsedSeconds] Time that the work took
 * @property {CliError} [error]
 */

const note = (/** @type {string} */ text) => { process.stderr.write(`${text}\n`); };
const print = (/** @type {string} */ text) => { process.stdout.write(`${text}\n`); };
const secondsSince = (/** @type {number} */ start) => Math.round((performance.now() - start) / 100) / 10;

const argv = process.argv.slice(2);
const isJson = argv.includes("--json");
const started = performance.now();
/** @type {Result[]} */
const results = [];
/** @type {Studio | undefined} */
let studio;
/** Set when the run has to stop. @type {number | undefined} */
let stopCode;

for (const signal of /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"])) {
  process.on(signal, () => {
    const code = 128 + os.constants.signals[signal];
    // Again: the user does not want to wait.
    if (stopCode !== undefined) process.exit(code);
    note("Stopping.");
    stop(code);
  });
}
// The reader of the output is gone. 141 is what a shell reports for this.
for (const stream of [process.stdout, process.stderr]) stream.on("error", () => stop(141));

/** The running step fails when the browser closes, and the run ends in its normal way. @param {number} code */
function stop(code) {
  if (stopCode !== undefined) return;
  stopCode = code;
  void studio?.close();
}

async function main() {
  /** @type {CliError | undefined} */
  let failure;
  try {
    const options = parse(argv);
    if (options.help) {
      process.stdout.write(HELP);
      return 0;
    }
    if (!options.inputs) {
      print(JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8")).version);
      return 0;
    }
    await run(options);
  } catch (error) {
    failure = asCliError(error);
  } finally {
    await studio?.close();
  }
  if (stopCode !== undefined) failure = new CliError("interrupted", "The run was stopped before the end.", "Run the same command again. Videos that are ready are skipped.");

  const count = (/** @type {Result["status"]} */ status) => results.filter((result) => result.status === status).length;
  const failed = count("failed");
  const exitCode = stopCode !== undefined ? stopCode
    : failure instanceof UsageError ? 2
      : failure instanceof SetupError ? 3
        : failure || failed ? 1 : 0;
  if (failure) note(`Error: ${failure.message}\n${failure.hint}`);
  const summary = { saved: count("saved"), listed: count("listed"), skipped: count("skipped"), failed, elapsedSeconds: secondsSince(started), exitCode };
  if (isJson) print(JSON.stringify({ summary, error: failure }));
  if (results.length) {
    note(`Done in ${summary.elapsedSeconds} s: ${/** @type {const} */ (["saved", "listed", "skipped", "failed"])
      .filter((status) => summary[status]).map((status) => `${summary[status]} ${status}`).join(", ")}.`);
  }
  return exitCode;
}

/** @param {Exclude<ReturnType<typeof parse>, {inputs?: undefined}>} options */
async function run({ inputs: paths, settings, out, recursive, overwrite, listViews, browser, show, timeout }) {
  const url = process.env.MODEL_MOTION_URL || SITE;
  if (!URL.canParse(url)) throw new UsageError("usage", "MODEL_MOTION_URL is not a web address.", "Remove this environment variable to use the normal site.");

  const { inputs, backups } = await findModels(paths, recursive);
  if (backups) note(`Ignored Revit backup files such as name.0001.rvt: ${backups}. Give the file itself to use one.`);
  if (!inputs.length) {
    throw new UsageError("no-models", "There are no RVT, IFC or NWC files in the folder.", recursive ? "Check the path." : "Check the path, or add --recursive to look in the folders inside it.");
  }
  const folder = listViews ? out : await prepareFolder(out);

  const names = videoNames(inputs.map(({ file }) => file));
  /** @param {Result} result */
  const report = (result) => {
    results.push(result);
    if (isJson) print(JSON.stringify(result));
    else if (result.status === "saved") print(/** @type {string} */ (result.video));
    else if (result.status === "listed") for (const view of result.views ?? []) print(`${result.file}\t${view}`);
    const time = result.elapsedSeconds === undefined ? "" : `, ${result.elapsedSeconds} s`;
    note(`[${results.length}/${inputs.length}] ${path.basename(result.file)}: ${result.status}${time}${result.error ? `. ${result.error.message} ${result.error.hint}` : ""}`);
  };

  for (const [index, { file, error }] of inputs.entries()) {
    if (stopCode !== undefined) return;
    if (error) {
      report({ file, status: "failed", error });
      continue;
    }
    const video = path.join(folder, names[index]);
    const skip = () => report({ file, status: "skipped", video, error: new CliError("video-exists", "The video exists already.", "Add --overwrite to replace it, or choose another folder with --out <dir>.") });
    const start = performance.now();
    /** @type {string[] | undefined} */
    let views;
    /** A folder that nobody else uses, on the same disk as the video. @type {string | undefined} */
    let work;
    try {
      if (!listViews && !overwrite && await exists(video)) {
        skip();
        continue;
      }
      if (!studio) {
        studio = new Studio({ url, browserPath: browser, show, timeout, note });
        await studio.start();
      }
      const saved = await studio.withModel(file, timeout, async (model) => {
        views = model.views;
        if (listViews) return;
        work = await mkdtemp(path.join(folder, ".model-motion-"));
        return model.save(settings, path.join(work, "video.mp4"));
      });
      if (stopCode !== undefined) return;
      if (!saved || !work) report({ file, status: "listed", views, elapsedSeconds: secondsSince(start) });
      else if (await publish(path.join(work, "video.mp4"), video, overwrite)) report({ file, status: "saved", video, ...saved, views, elapsedSeconds: secondsSince(start) });
      else skip();
    } catch (error) {
      if (stopCode !== undefined) return;
      // These are the same for every model.
      if (error instanceof UsageError || error instanceof SetupError) throw error;
      report({ file, status: "failed", views, elapsedSeconds: secondsSince(start), error: asCliError(error) });
    } finally {
      if (work) await rm(work, { recursive: true, force: true, maxRetries: 5 });
    }
  }
}

/** Returns the real path, so that a link that changes during the run has no effect. @param {string} folder */
async function prepareFolder(folder) {
  try {
    await mkdir(folder, { recursive: true });
    await access(folder, constants.W_OK);
    return await realpath(folder);
  } catch {
    throw new UsageError("bad-out", `Videos cannot be written to ${folder}.`, "Choose a folder that you can write to with --out <dir>.");
  }
}

const exitCode = await main();
// Windows writes to pipes later. What is left of a hung browser would keep the command open, so it ends here.
for (const stream of [process.stdout, process.stderr]) await new Promise((resolve) => { stream.write("", resolve); });
process.exit(stopCode ?? exitCode);

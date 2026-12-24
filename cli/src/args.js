import { parseArgs } from "node:util";
import { UsageError } from "./errors.js";

export const HELP = `Turn Revit, IFC and Navisworks models into MP4 videos. The files stay on this computer.

Usage: npx -y model-motion <files or folders...> [options]

  --out <dir>          Folder for the videos. Default: the current folder
  --motion <name>      orbit: the camera goes around the model (default)
                       build: the same while the model rises floor by floor
                       floors: the camera stands still, the floors come one after another
  --view <name>        View to start from. Default: {3D}, or the first view without it
  --speed <number>     0.5, 1, 1.5 or 2. Default: 1, a video of 20 seconds
  --scale <percent>    Size of the model in the picture, 40 to 286. Default: 100, it fits
  --angle <degrees>    Turn the start of the camera, -360 to 360. Default: 0, the view
  --recursive          Also look in the folders inside a folder
  --overwrite          Replace videos that exist. Without it these models are skipped
  --list-views         Print the views of each file and make no video
  --json               Print one JSON object per model and a summary to stdout
  --browser <path>     Chrome, Edge or another Chromium browser to use
  --show               Show the browser window
  --timeout <seconds>  Longest time for one model. Default: 900
  --help, --version

Exit codes: 0 all fine, 1 some models failed, 2 wrong usage, 3 no usable browser or site not reachable.
Needs Chrome or Edge on this computer and access to https://sharafutdinov.online.
`;

const OPTIONS = /** @type {const} */ ({
  out: { type: "string", default: "." },
  motion: { type: "string", default: "orbit" },
  view: { type: "string" },
  speed: { type: "string", default: "1" },
  scale: { type: "string" },
  angle: { type: "string" },
  recursive: { type: "boolean", default: false },
  overwrite: { type: "boolean", default: false },
  "list-views": { type: "boolean", default: false },
  json: { type: "boolean", default: false },
  browser: { type: "string" },
  show: { type: "boolean", default: false },
  timeout: { type: "string", default: "900" },
  help: { type: "boolean", short: "h", default: false },
  version: { type: "boolean", short: "v", default: false },
});

/** setTimeout takes no longer time. */
const LONGEST_TIMEOUT = 2_000_000;

/**
 * @typedef {object} Settings What the page gets. Missing values keep the default of the page.
 * @property {string} motion
 * @property {number} speed
 * @property {string} [view]
 * @property {number} [scale]
 * @property {number} [angle]
 */

/** @param {string[]} argv */
export function parse(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: joinNegativeNumbers(argv), options: OPTIONS, allowPositionals: true });
  } catch (error) {
    throw usage(/** @type {Error} */ (error).message);
  }
  const { values, positionals } = parsed;
  if (values.help || values.version) return { help: values.help, version: values.version };
  if (!positionals.length) throw usage("No files or folders were given.");

  const settings = /** @type {Settings} */ ({
    motion: oneOf("motion", values.motion, ["orbit", "build", "floors"]),
    speed: Number(oneOf("speed", String(Number(values.speed)), ["0.5", "1", "1.5", "2"])),
  });
  if (values.view !== undefined) settings.view = values.view;
  if (values.scale !== undefined) settings.scale = number("scale", values.scale, (value) => value > 0, "a percentage above 0, for example --scale 120");
  if (values.angle !== undefined) settings.angle = number("angle", values.angle, () => true, "a number of degrees, for example --angle 45");
  return {
    help: false,
    version: false,
    inputs: positionals,
    settings,
    out: values.out,
    recursive: values.recursive,
    overwrite: values.overwrite,
    listViews: values["list-views"],
    browser: values.browser,
    show: values.show,
    timeout: number("timeout", values.timeout, (value) => value > 0 && value <= LONGEST_TIMEOUT, `a number of seconds from 1 to ${LONGEST_TIMEOUT}, for example --timeout 1800`),
  };
}

/** parseArgs takes the value in "--angle -45" for another option. @param {string[]} argv */
function joinNegativeNumbers(argv) {
  /** @type {string[]} */
  const joined = [];
  for (const arg of argv) {
    if (/^-[\d.]/.test(arg) && /^--(angle|scale|speed|timeout)$/.test(joined.at(-1) ?? "")) joined.push(`${joined.pop()}=${arg}`);
    else joined.push(arg);
  }
  return joined;
}

/** @param {string} name @param {string} value @param {string[]} allowed */
function oneOf(name, value, allowed) {
  if (!allowed.includes(value)) throw usage(`--${name} must be one of: ${allowed.join(", ")}.`);
  return value;
}

/** @param {string} name @param {string} text @param {(value: number) => boolean} isValid @param {string} expected */
function number(name, text, isValid, expected) {
  const value = text.trim() ? Number(text) : NaN;
  if (!Number.isFinite(value) || !isValid(value)) throw usage(`--${name} must be ${expected}.`);
  return value;
}

/** @param {string} message */
const usage = (message) => new UsageError("usage", message, "Correct the command. npx -y model-motion --help lists all options.");

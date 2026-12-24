import { constants, copyFile, link, lstat, readdir, realpath, rename, stat } from "node:fs/promises";
import path from "node:path";
import { CliError } from "./errors.js";

const MODEL = /\.(rvt|ifc|nwc)$/i;
/** Revit keeps older versions of a project as name.0001.rvt. */
const BACKUP = /\.\d{4}\.rvt$/i;
const byName = new Intl.Collator("en", { numeric: true }).compare;

/** @typedef {{file: string, error?: CliError}} Input `file` is as given, or below the folder as given. */

/**
 * The models of the command in their order. A path that cannot be used stays in the list with its error.
 * @param {string[]} paths
 * @param {boolean} recursive
 */
export async function findModels(paths, recursive) {
  /** @type {Map<string, Input>} */
  const found = new Map();
  let backups = 0;
  /** @param {string} file @param {CliError} [error] @param {string} [key] The real path, to take each file once */
  const add = (file, error, key = file) => {
    if (!found.has(key)) found.set(key, { file, error });
  };

  /** @param {string} folder */
  async function readFolder(folder) {
    let entries;
    try {
      entries = await readdir(folder);
    } catch {
      add(folder, new CliError("not-readable", "The folder cannot be read.", "Check the permissions of the folder, or give another one."));
      return;
    }
    const folders = [];
    for (const name of entries.sort(byName)) {
      if (name.startsWith(".")) continue;
      const entry = path.join(folder, name);
      if (MODEL.test(name)) {
        if (!(await stat(entry).catch(() => undefined))?.isFile()) continue;
        if (BACKUP.test(name)) backups++;
        else add(entry);
      } else if (recursive) folders.push(entry);
    }
    for (const entry of folders) {
      // lstat, because a link to a folder above would never end.
      if ((await lstat(entry).catch(() => undefined))?.isDirectory()) await readFolder(entry);
    }
  }

  for (const given of paths) {
    let info;
    try {
      info = await stat(given);
    } catch (error) {
      const { code } = /** @type {NodeJS.ErrnoException} */ (error);
      add(given, code === "ENOENT"
        ? new CliError("not-found", "The file or folder does not exist.", "Check the path and put it in quotes if it has spaces. Give the folder instead of a pattern such as *.rvt.")
        : new CliError("not-readable", `The file or folder cannot be read (${code}).`, "Check its permissions, or give another one."));
      continue;
    }
    if (info.isDirectory()) await readFolder(await realpath(given));
    else if (!MODEL.test(given)) add(given, new CliError("unsupported-format", "Only RVT, IFC and NWC files can be opened.", "Export the model to IFC or NWC and give that file."));
    else add(given, undefined, path.join(await realpath(path.dirname(given)), path.basename(given)));
  }
  return { inputs: [...found.values()], backups };
}

/**
 * The video names, in the order of the files. Files with the same base name keep their extension,
 * and a number follows if that is not enough. Upper and lower case are the same on many disks.
 * @param {string[]} files
 */
export function videoNames(files) {
  const key = (/** @type {string} */ name) => name.toUpperCase().toLowerCase().normalize("NFC");
  const bases = files.map((file) => path.parse(file).name);
  /** @type {Map<string, number>} */
  const count = new Map();
  for (const base of bases) count.set(key(base), (count.get(key(base)) ?? 0) + 1);
  const used = new Set();
  return files.map((file, index) => {
    const name = count.get(key(bases[index])) === 1 ? bases[index] : path.basename(file);
    let unique = name;
    for (let copy = 2; used.has(key(unique)); copy++) unique = `${name}-${copy}`;
    used.add(key(unique));
    return `${unique}.mp4`;
  });
}

/** Only a missing file is free. A folder or a broken link in the place of the video is an error. @param {string} file */
export async function exists(file) {
  try {
    await lstat(file);
    if (await stat(file).then((found) => found.isFile(), () => false)) return true;
    throw new CliError("name-taken", `${file} is not a video, but it has the name of the video.`, "Move it away, or choose another folder with --out <dir>.");
  } catch (error) {
    if (/** @type {NodeJS.ErrnoException} */ (error).code === "ENOENT") return false;
    throw error;
  }
}

/**
 * Puts a complete video in its place. Returns false if there is a file and it may not be replaced.
 * @param {string} from
 * @param {string} to
 * @param {boolean} overwrite
 */
export async function publish(from, to, overwrite) {
  if (overwrite) {
    await rename(from, to);
    return true;
  }
  const isTaken = (/** @type {NodeJS.ErrnoException} */ error) => error.code === "EEXIST";
  try {
    await link(from, to);
  } catch (error) {
    if (isTaken(/** @type {any} */ (error))) return false;
    // Not every disk has links.
    try {
      await copyFile(from, to, constants.COPYFILE_EXCL);
    } catch (copyError) {
      if (isTaken(/** @type {any} */ (copyError))) return false;
      throw copyError;
    }
  }
  return true;
}

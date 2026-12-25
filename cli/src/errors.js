/** An error that a person or an agent can act on: what went wrong and what to do next. */
export class CliError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {string} hint
   */
  constructor(code, message, hint) {
    super(message);
    this.code = code;
    this.hint = hint;
  }

  toJSON() {
    return { code: this.code, message: this.message, hint: this.hint };
  }
}

/** Stops the whole run with exit code 2. */
export class UsageError extends CliError {}

/** Stops the whole run with exit code 3: no browser, no site, or a page that this version does not know. */
export class SetupError extends CliError {}

const EXPORT_AGAIN = "Export the 3D view to IFC in the program that made the file, then run the command with that IFC.";

/** What to do about the error codes of the page. @type {Record<string, string>} */
const PAGE_HINTS = {
  "unsupported-version": `Save the model in a newer version. If that is not possible: ${EXPORT_AGAIN}`,
  "not-a-model": "The content is not an RVT, IFC or NWC, whatever the file is called. Use the model itself, or export it to IFC.",
  unreadable: "Check that the file still exists and can be read. If it is in a cloud folder, download it to this computer first.",
  corrupt: "The file is damaged or was not copied completely. Copy or export it again, then run the command again.",
  "no-geometry": "The file has no visible 3D geometry, for example only drawings or links. Use the linked file itself, or export a 3D view that has elements in it.",
  "out-of-memory": "RVT and IFC can have up to 1 GB, NWC up to 200 MB. Close other programs and try again, or export a smaller part of the model to IFC or NWC.",
  unavailable: "A part of the site did not load. Check the connection and run the command again.",
  "unsupported-browser": "Update Chrome or Edge, or give another one with --browser <path>.",
  graphics: "Run the command again with --show. If it still fails, turn on hardware acceleration in Chrome or Edge.",
  "context-lost": "The graphics card ran out of memory or was reset. Close other programs and run the command again for this file.",
  "no-encoder": "This browser cannot make MP4 videos. Update Chrome or Edge, or give another one with --browser <path>.",
  export: "Run the command again for this file. If it fails again, add --show.",
};

/** @param {{code?: string, message?: string}} error */
export function pageError({ code = "unknown", message }) {
  // A value that the page refuses is wrong for every model. The message lists the right ones.
  if (code === "invalid") return new UsageError(code, message ?? "The page refused an option.", "Correct the option and run the command again.");
  return new CliError(
    code,
    // The page goes on with advice for a person at the page. The hint has the advice for the command.
    message?.split(/(?<=\.)\s/, 1)[0] || "The page could not make the video.",
    PAGE_HINTS[code] ?? `Run the command again for this file. If it fails again: ${EXPORT_AGAIN}`,
  );
}

/** @param {unknown} error */
export function asCliError(error) {
  if (error instanceof CliError) return error;
  const { code, message } = /** @type {NodeJS.ErrnoException} */ (error);
  if (code === "ENOSPC") return new CliError("disk-full", "There is no free space on the disk.", "Free some space or choose another folder with --out <dir>, then run the command again.");
  if (code === "EACCES" || code === "EPERM" || code === "EROFS") {
    return new CliError("no-permission", firstLine(message), "Choose a folder that you can write to with --out <dir>, and check that the model file can be read.");
  }
  return new CliError("unexpected", firstLine(message), "Run the command again. If it fails again, report it without attaching the model: https://github.com/sharafutdinovdi/model-motion/issues");
}

/** Playwright adds a call log below the message. @param {unknown} text */
export function firstLine(text) {
  return String(text).split("\n", 1)[0].trim();
}

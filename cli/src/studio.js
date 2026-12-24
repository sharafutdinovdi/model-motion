import { execFile } from "node:child_process";
import { rmSync } from "node:fs";
import { mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { CliError, SetupError, firstLine, pageError } from "./errors.js";

/** @typedef {import("playwright-core").Browser} Browser */
/** @typedef {import("playwright-core").BrowserContext} BrowserContext */
/** @typedef {import("playwright-core").Page} Page */

const INTERFACE_VERSION = 1;
const START_SECONDS = 90;
const LAUNCH_SECONDS = 30;
const LOAD_SECONDS = 60;
const CLOSE_SECONDS = 5;
const SANDBOX_HINT = "If you are an agent in a sandbox, ask for permission to run this command outside it: it starts the installed browser and needs access to the site.";

/** The page in the installed browser. One browser for the run, a fresh page for each model. */
export class Studio {
  /** @type {Browser | undefined} */
  #browser;
  /** The page of the check at the start. The first model uses it. @type {Page | undefined} */
  #checked;
  /** Files of the site that never change, so that a fresh page does not load them again. @type {Map<string, {headers: Record<string, string>, body: Buffer}>} */
  #siteFiles = new Map();
  #closed = false;
  /** The browser profiles and downloads of this run. @type {string | undefined} */
  #temp;
  #removeTemp = () => {
    if (this.#temp) rmSync(this.#temp, { recursive: true, force: true, maxRetries: 5 });
  };

  /**
   * @param {{url: string, browserPath?: string, show: boolean, timeout: number, note: (text: string) => void}} options
   */
  constructor({ url, browserPath, show, timeout, note }) {
    this.url = url;
    this.browserPath = browserPath;
    this.show = show;
    this.startSeconds = Math.min(START_SECONDS, timeout);
    this.note = note;
  }

  /** Opens the page and checks that this browser can make videos. */
  async start() {
    if (await isSandboxed()) throw new SetupError("sandboxed", "This command runs in a sandbox, where the browser cannot start.", SANDBOX_HINT);
    if (process.platform === "linux") await skipCoreDumps();
    // Playwright leaves an empty profile when there is no browser, so all its folders go into one that is removed.
    this.#temp = await mkdtemp(path.join(os.tmpdir(), "mm-"));
    Object.assign(process.env, { TMPDIR: this.#temp, TEMP: this.#temp, TMP: this.#temp });

    let missing = await this.#check();
    if (missing && !this.show) {
      this.note(`The browser has no ${missing} without a window. Trying once with a window.`);
      this.show = true;
      await this.#closeBrowser();
      missing = await this.#check();
    }
    if (missing) {
      throw new SetupError("unsupported-browser", `The browser has no ${missing}.`,
        "Update Chrome or Edge and turn on hardware acceleration in its settings, or give another browser with --browser <path>.");
    }
  }

  #check() {
    return this.#inTime(async () => {
      this.#checked = await this.#openPage();
      return missingFeature(this.#checked);
    });
  }

  /**
   * For everything before a model. A browser that does not answer is closed.
   * @template T
   * @param {() => Promise<T>} work
   * @returns {Promise<T>}
   */
  async #inTime(work) {
    /** @type {NodeJS.Timeout | undefined} */
    let timer;
    const late = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new SetupError("start-timeout", `The browser and the page were not ready after ${this.startSeconds} seconds.`,
        `Check the internet connection and run the command again with --timeout ${START_SECONDS} or more. ${SANDBOX_HINT}`)), this.startSeconds * 1000);
    });
    try {
      return await Promise.race([work(), late]);
    } catch (error) {
      await this.#closeBrowser();
      if (error instanceof CliError) throw error;
      throw new SetupError("browser-failed", `The browser stopped at the start: ${firstLine(/** @type {Error} */ (error).message)}`, `Run the command again. ${SANDBOX_HINT}`);
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Opens one model in a fresh page. The page is closed when `use` is done, failed or took too long.
   * @template T
   * @param {string} file
   * @param {number} seconds
   * @param {(page: ModelPage) => Promise<T>} use
   * @returns {Promise<T>}
   */
  async withModel(file, seconds, use) {
    const page = this.#checked ?? await this.#inTime(() => this.#openPage());
    this.#checked = undefined;
    /** @type {NodeJS.Timeout | undefined} */
    let timer;
    const stopped = new Promise((_, reject) => {
      page.once("crash", () => reject(crashError()));
      timer = setTimeout(() => reject(new CliError("timeout", `The model was not finished after ${seconds} seconds.`,
        `Run the command again for this file with a longer time, for example --timeout ${Math.ceil(seconds * 2)}.`)), seconds * 1000);
    });
    const work = openModel(page, file).then(use);
    try {
      return await Promise.race([work, stopped]);
    } catch (error) {
      // The step that was running can report the crash first.
      throw error instanceof CliError || !/crashed|has been closed/.test(/** @type {Error} */ (error).message) ? error : crashError();
    } finally {
      clearTimeout(timer);
      // A hung page does not always close. Then the browser goes, and the next model starts a new one.
      if (!await settles(page.context().close(), CLOSE_SECONDS)) await this.#closeBrowser();
      await settles(work, CLOSE_SECONDS);
    }
  }

  async close() {
    this.#closed = true;
    await this.#closeBrowser();
  }

  async #closeBrowser() {
    const browser = this.#browser;
    this.#browser = this.#checked = undefined;
    // What is left of a hung browser is ended by Playwright when this process exits.
    if (browser) await settles(browser.close(), CLOSE_SECONDS);
  }

  async #launch() {
    const targets = this.browserPath ? [{ executablePath: this.browserPath }] : [{ channel: "chrome" }, { channel: "msedge" }];
    /** @type {string | undefined} */
    let failure;
    for (const target of targets) {
      try {
        await this.#launchTarget(target);
        return;
      } catch (error) {
        if (error instanceof CliError) throw error;
        const { message } = /** @type {Error} */ (error);
        if (!/is not found at|executable doesn't exist/i.test(message)) failure ??= firstLine(message);
      } finally {
        // At the exit Playwright ends a browser that hangs. The folder goes after that, so this listener has to be the last one.
        process.off("exit", this.#removeTemp).on("exit", this.#removeTemp);
      }
    }
    if (failure) {
      throw new SetupError("browser-failed", `The browser did not start: ${failure}`, `${SANDBOX_HINT} Otherwise update the browser, or give another one with --browser <path>.`);
    }
    throw this.browserPath
      ? new SetupError("no-browser", `There is no browser at ${this.browserPath}.`, "Give the path of the program file of Chrome, Edge or another Chromium browser, or leave out --browser.")
      : new SetupError("no-browser", "Chrome or Edge was not found on this computer.", "Install Google Chrome or Microsoft Edge, or give the path of another Chromium browser with --browser <path>.");
  }

  /** @param {{executablePath?: string, channel?: string}} target */
  async #launchTarget(target) {
    const options = { ...target, headless: !this.show, timeout: LAUNCH_SECONDS * 1000, handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false };
    /** @type {Browser} */
    let browser;
    try {
      browser = await chromium.launch({ ...options, chromiumSandbox: true });
    } catch (error) {
      // Containers often do not let the browser build its own sandbox.
      if (process.platform !== "linux" || !/sandbox/i.test(/** @type {Error} */ (error).message)) throw error;
      this.note("The browser cannot use its own sandbox here. Starting it without.");
      browser = await chromium.launch({ ...options, chromiumSandbox: false });
    }
    if (this.#closed) {
      await settles(browser.close(), CLOSE_SECONDS);
      throw new CliError("interrupted", "The run was stopped.", "Run the command again.");
    }
    this.#browser = browser;
  }

  /** @returns {Promise<Page>} */
  async #openPage() {
    if (!this.#browser?.isConnected()) await this.#launch();
    const context = await /** @type {Browser} */ (this.#browser).newContext({
      viewport: { width: 1280, height: 900 },
      // The preview stands still, which leaves the graphics card to the video.
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    try {
      await this.#keepLocal(context);
      const page = await context.newPage();
      await this.#load(page);
      return page;
    } catch (error) {
      await settles(context.close(), CLOSE_SECONDS);
      throw error;
    }
  }

  /**
   * The page may only read from its own site. Everything that carries data, the visit counters too, is stopped here.
   * @param {BrowserContext} context
   */
  async #keepLocal(context) {
    const { origin } = new URL(this.url);
    await context.route(() => true, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.protocol === "blob:" || url.protocol === "data:") return route.continue();
      if (url.origin !== origin || request.method() !== "GET" || request.postDataBuffer() || /^\/(api\/analytics|_vercel)\//.test(url.pathname)) {
        return route.abort("blockedbyclient");
      }
      const known = this.#siteFiles.get(url.href);
      return known ? route.fulfill(known) : route.continue();
    });
    // Requests that a page sends while it closes get past the interception, so it does not learn that it closes.
    await context.addInitScript(() => {
      navigator.sendBeacon = () => true;
      for (const type of ["pagehide", "visibilitychange", "beforeunload", "unload"]) {
        addEventListener(type, (event) => event.stopImmediatePropagation(), { capture: true });
      }
    });
    await context.routeWebSocket(() => true, (socket) => socket.close());
    // Interception turns the cache of the browser off.
    context.on("response", async (response) => {
      const headers = response.headers();
      if (response.status() !== 200 || !headers["cache-control"]?.includes("immutable") || this.#siteFiles.has(response.url())) return;
      const body = await response.body().catch(() => undefined);
      // The body is already unpacked.
      const { "content-encoding": _, "content-length": __, ...rest } = headers;
      if (body) this.#siteFiles.set(response.url(), { headers: rest, body });
    });
  }

  /** @param {Page} page */
  async #load(page) {
    const { host } = new URL(this.url);
    let status;
    try {
      status = (await page.goto(this.url, { timeout: LOAD_SECONDS * 1000 }))?.status() ?? 0;
    } catch (error) {
      throw new SetupError("site-unreachable", `${host} could not be opened: ${firstLine(/** @type {Error} */ (error).message)}`,
        `Check the internet connection and that ${host} is allowed, then run the command again. ${SANDBOX_HINT}`);
    }
    if (status !== 200) {
      throw new SetupError("site-unreachable", `${host} answered with status ${status}.`, "Wait a few minutes and run the command again.");
    }
    const version = await page.waitForFunction(() => /** @type {any} */ (window).modelMotion?.version, undefined, { timeout: LOAD_SECONDS * 1000, polling: 100 })
      .then((handle) => handle.jsonValue(), (error) => {
        if (/** @type {Error} */ (error).name !== "TimeoutError") throw error;
      });
    if (version !== INTERFACE_VERSION) {
      throw new SetupError("update-required", "This version of model-motion does not fit the site.", "Update it: run the same command with npx -y model-motion@latest.");
    }
  }
}

const crashError = () => new CliError("page-crashed", "The browser page crashed, most likely because the memory was full.",
  "Close other programs and run the command again for this file, or export a smaller part of the model to IFC or NWC.");

/**
 * The browser puts its pages into a macOS sandbox, which does not work inside another one: it crashes, and macOS shows a
 * window about it. Agents run commands in such a sandbox.
 * @returns {Promise<boolean>}
 */
function isSandboxed() {
  if (process.platform !== "darwin") return Promise.resolve(false);
  return new Promise((resolve) => {
    execFile("/usr/bin/sandbox-exec", ["-p", "(version 1)(allow default)", "/usr/bin/true"], (error, _, stderr) => {
      resolve(!!error && /not permitted/.test(`${stderr}${error.message}`));
    });
  });
}

/**
 * Linux can hold a crashed page for minutes while it writes a core dump, and the crash looks like a hang until then.
 * The browser takes this limit over from this process. Without the program prlimit the dumps stay.
 * @returns {Promise<void>}
 */
function skipCoreDumps() {
  return new Promise((resolve) => {
    execFile("prlimit", ["--pid", String(process.pid), "--core=0:"], () => resolve());
  });
}

/** @param {Page} page */
function missingFeature(page) {
  return page.evaluate(async () => {
    if (!document.createElement("canvas").getContext("webgl2")) return "WebGL 2";
    const config = { codec: "avc1.640028", width: 1920, height: 1080, framerate: 30, bitrate: 10e6 };
    const answer = await globalThis.VideoEncoder?.isConfigSupported(config).catch(() => undefined);
    return answer?.supported ? undefined : "H.264 encoder";
  });
}

/**
 * Hands over the path, so the browser reads the file itself and large files do not go through this process.
 * @param {Page} page
 * @param {string} file
 */
async function openModel(page, file) {
  const input = (await page.evaluateHandle(() => {
    const element = document.createElement("input");
    element.type = "file";
    return element;
  })).asElement();
  await /** @type {import("playwright-core").ElementHandle<HTMLInputElement>} */ (input).setInputFiles(file);
  const model = new ModelPage(page);
  const { views, settings } = await call(page, "open", input);
  model.views = views;
  model.startView = settings.view;
  return model;
}

/** A page with an open model. */
export class ModelPage {
  /** @type {string[]} */
  views = [];
  /** The view that the page chose: "{3D}" if the file has it, or the first one. */
  startView = "";

  /** @param {Page} page */
  constructor(page) {
    this.page = page;
  }

  /**
   * @param {import("./args.js").Settings} settings
   * @param {string} target
   */
  async save(settings, target) {
    const view = settings.view === undefined ? this.startView : findView(this.views, settings.view);
    await call(this.page, "set", { ...settings, view });
    const downloading = this.page.waitForEvent("download", { timeout: 0 });
    // Only waited for after the save, which can fail first.
    downloading.catch(() => {});
    const { seconds, bytes } = await call(this.page, "save", { download: true });
    await (await downloading).saveAs(target);
    return { view, seconds, bytes };
  }
}

/** @param {string[]} views @param {string} wanted */
function findView(views, wanted) {
  const same = (/** @type {string} */ name) => name.trim().toLowerCase() === wanted.trim().toLowerCase();
  const view = views.includes(wanted) ? wanted : views.find(same);
  if (view === undefined) {
    throw new CliError("view-not-found", `The file has no view "${wanted}".`, `Use one of its views with --view: ${views.map((name) => `"${name}"`).join(", ")}.`);
  }
  return view;
}

/**
 * Calls the interface of the page. An error would lose its code on the way, so it comes back as a value.
 * @param {Page} page
 * @param {"open" | "set" | "save"} method
 * @param {unknown} argument For `open` the input element with the file.
 */
async function call(page, method, argument) {
  const answer = await page.evaluate(async ({ method, argument }) => {
    try {
      const value = argument instanceof HTMLInputElement ? argument.files?.[0] : argument;
      const { views, settings, seconds, bytes } = await /** @type {any} */ (window).modelMotion[method](value);
      return { views, settings, seconds, bytes };
    } catch (error) {
      const { code, message } = /** @type {any} */ (error) ?? {};
      return { error: { code, message } };
    }
  }, { method, argument });
  if (answer.error) throw pageError(answer.error);
  return answer;
}

/** Waits for the end, good or bad, but not longer than this. @param {Promise<unknown>} promise @param {number} seconds */
async function settles(promise, seconds) {
  /** @type {NodeJS.Timeout | undefined} */
  let timer;
  const late = new Promise((resolve) => { timer = setTimeout(resolve, seconds * 1000, false); });
  const settled = await Promise.race([promise.then(() => true, () => true), late]);
  clearTimeout(timer);
  return settled;
}

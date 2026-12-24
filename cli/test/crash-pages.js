// Loaded before the command: a page that logs "crash this page" crashes for real. NO_BROWSER asks for a browser that is most likely not there.
import { chromium } from "playwright-core";

const launch = chromium.launch.bind(chromium);
chromium.launch = async (options) => {
  const browser = await launch(process.env.NO_BROWSER ? { ...options, channel: "msedge-dev" } : options);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (contextOptions) => {
    const context = await newContext(contextOptions);
    context.on("console", async (message) => {
      if (message.text() !== "crash this page") return;
      const session = await context.newCDPSession(message.page());
      session.send("Page.crash").catch(() => {});
    });
    return context;
  };
  return browser;
};

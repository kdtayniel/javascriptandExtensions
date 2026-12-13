const CODE_KEY = "savedCode";
const AUTO_KEY = "autoRun";

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url) return;

  const { [CODE_KEY]: code = "", [AUTO_KEY]: autoRun = false } =
    await chrome.storage.local.get([CODE_KEY, AUTO_KEY]);
  if (!autoRun || !code.trim() || !/^https?:/.test(tab.url)) return;

  try {
    await chrome.scripting.executeScript({
      // Run only in the page's top-level document. Sandboxed or about:blank
      // child frames must not be targeted by automatic execution.
      target: { tabId, frameIds: [0] },
      world: "MAIN",
      func: (source) => {
        try {
          (0, eval)(source);
        } catch (error) {
          console.error("keep the consol:", error);
        }
      },
      args: [code]
    });
  } catch (error) {
    console.warn("keep the consol could not run on this page:", error);
  }
});

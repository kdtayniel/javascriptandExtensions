const MENU_ROOT_ID = "ihatethisfileexten_root";
const MENU_SAVE_PNG_ID = "ihatethisfileexten_save_png";
const MENU_SAVE_JPG_ID = "ihatethisfileexten_save_jpg";
const OFFSCREEN_DOCUMENT_PATH = "offscreen.html";

let creatingOffscreen = null;
let activeConversions = 0;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ROOT_ID,
      title: "ihatethisfileexten",
      contexts: ["image"]
    });

    chrome.contextMenus.create({
      id: MENU_SAVE_PNG_ID,
      parentId: MENU_ROOT_ID,
      title: "PNG로 저장",
      contexts: ["image"]
    });

    chrome.contextMenus.create({
      id: MENU_SAVE_JPG_ID,
      parentId: MENU_ROOT_ID,
      title: "JPG로 저장",
      contexts: ["image"]
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== MENU_SAVE_PNG_ID && info.menuItemId !== MENU_SAVE_JPG_ID) {
    return;
  }

  const srcUrl = info.srcUrl;
  if (!srcUrl) {
    console.error("[ihatethisfileexten] Missing image srcUrl.");
    return;
  }

  const format = info.menuItemId === MENU_SAVE_PNG_ID ? "png" : "jpg";
  const filename = buildOutputFilename(srcUrl, format);

  activeConversions += 1;
  try {
    const dataUrl = await fetchImageAsDataUrl(srcUrl);
    await ensureOffscreenDocument();

    const response = await chrome.runtime.sendMessage({
      target: "offscreen",
      action: "convert",
      dataUrl,
      srcUrl,
      format
    });

    if (!response || !response.ok || !response.dataUrl) {
      throw new Error(response?.error || "Image conversion failed.");
    }

    await chrome.downloads.download({
      url: response.dataUrl,
      filename,
      saveAs: false,
      conflictAction: "uniquify"
    });
  } catch (err) {
    console.error("[ihatethisfileexten] Failed to convert/save image:", err);
  } finally {
    activeConversions = Math.max(0, activeConversions - 1);
    if (activeConversions === 0) {
      await closeOffscreenDocumentIfOpen();
    }
  }
});

async function fetchImageAsDataUrl(srcUrl) {
  if (srcUrl.startsWith("data:")) {
    return srcUrl;
  }

  // Try anonymous fetch first (cleanest for public CDNs), then retry with credentials
  const attempts = [
    { credentials: "omit" },
    { credentials: "include" }
  ];

  for (const options of attempts) {
    try {
      const response = await fetch(srcUrl, options);
      if (!response.ok) {
        continue;
      }
      const blob = await response.blob();
      if (!blob || blob.size === 0) {
        continue;
      }
      const buffer = await blob.arrayBuffer();
      const base64 = arrayBufferToBase64(buffer);
      const mimeType = blob.type && blob.type.startsWith("image/")
        ? blob.type
        : guessMimeTypeFromUrl(srcUrl);
      return `data:${mimeType};base64,${base64}`;
    } catch (_err) {
      // Fall through to next attempt or offscreen fallback
    }
  }

  return null;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

function guessMimeTypeFromUrl(url) {
  const lower = url.split(/[?#]/)[0].toLowerCase();
  if (lower.endsWith(".png") || lower.endsWith(".apng")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".jfif")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".avif")) return "image/avif";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".bmp")) return "image/bmp";
  if (lower.endsWith(".ico")) return "image/x-icon";
  return "application/octet-stream";
}

function buildOutputFilename(srcUrl, targetExt) {
  let baseName = "image";

  if (srcUrl && !srcUrl.startsWith("data:") && !srcUrl.startsWith("blob:")) {
    try {
      const parsed = new URL(srcUrl);
      const rawPath = parsed.pathname.split(/[?#]/)[0];
      const segments = rawPath.split("/").filter(Boolean);
      if (segments.length > 0) {
        let last = segments[segments.length - 1];
        try {
          last = decodeURIComponent(last);
        } catch (_e) {
          // Keep raw segment if URI decoding fails
        }
        // Strip query/hash fragments defensively if encoded or residual
        last = last.split(/[?#]/)[0];
        // Strip common image extensions so .webp / .avif / etc. are cleanly replaced
        last = last.replace(/\.(webp|avif|png|jpe?g|gif|bmp|svg|tiff?|ico|heic|heif|jfif|apng|jxl)$/i, "");
        // Sanitize illegal filesystem characters
        last = last.replace(/[\\/:*?"<>|\u0000-\u001F]/g, "_").trim();
        // Avoid trailing dots/spaces (Windows compatibility) and overly long names
        last = last.replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 120);
        if (last.length > 0) {
          baseName = last;
        }
      }
    } catch (_err) {
      baseName = "image";
    }
  }

  return `${baseName}.${targetExt}`;
}

async function ensureOffscreenDocument() {
  const offscreenUrl = chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH);

  if (chrome.runtime.getContexts) {
    const existingContexts = await chrome.runtime.getContexts({
      contextTypes: ["OFFSCREEN_DOCUMENT"],
      documentUrls: [offscreenUrl]
    });
    if (existingContexts.length > 0) {
      return;
    }
  }

  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }

  creatingOffscreen = chrome.offscreen.createDocument({
    url: OFFSCREEN_DOCUMENT_PATH,
    reasons: ["BLOBS"],
    justification: "Decode clicked images and re-encode them to PNG (preserving transparency) or JPG (white background)."
  });

  try {
    await creatingOffscreen;
  } finally {
    creatingOffscreen = null;
  }
}

async function closeOffscreenDocumentIfOpen() {
  if (!chrome.offscreen || !chrome.offscreen.closeDocument) {
    return;
  }
  try {
    const offscreenUrl = chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH);
    if (chrome.runtime.getContexts) {
      const existingContexts = await chrome.runtime.getContexts({
        contextTypes: ["OFFSCREEN_DOCUMENT"],
        documentUrls: [offscreenUrl]
      });
      if (existingContexts.length === 0) {
        return;
      }
    }
    await chrome.offscreen.closeDocument();
  } catch (_err) {
    // Ignore close errors if already closed
  }
}

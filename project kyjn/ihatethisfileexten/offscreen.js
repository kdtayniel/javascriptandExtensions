chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.target !== "offscreen" || message.action !== "convert") {
    return false;
  }

  convertImage(message)
    .then((dataUrl) => {
      sendResponse({ ok: true, dataUrl });
    })
    .catch((err) => {
      sendResponse({ ok: false, error: err?.message || String(err) });
    });

  return true;
});

async function convertImage({ dataUrl, srcUrl, format }) {
  const blob = await resolveImageBlob(dataUrl, srcUrl);

  let source = null;
  let objectUrl = null;
  let isBitmap = false;

  try {
    try {
      source = await createImageBitmap(blob);
      isBitmap = true;
    } catch (_bitmapErr) {
      objectUrl = URL.createObjectURL(blob);
      source = await loadImageElement(objectUrl, false);
    }

    const width = isBitmap ? source.width : (source.naturalWidth || source.width);
    const height = isBitmap ? source.height : (source.naturalHeight || source.height);

    if (!width || !height) {
      throw new Error("Decoded image has invalid dimensions.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      throw new Error("Could not initialize 2D canvas context.");
    }

    if (format === "jpg") {
      // Flatten transparency onto solid white before JPEG encoding
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
    } else {
      // Keep canvas completely transparent to preserve alpha channel for PNG
      ctx.clearRect(0, 0, width, height);
    }

    ctx.drawImage(source, 0, 0, width, height);

    if (format === "jpg") {
      return canvas.toDataURL("image/jpeg", 0.92);
    }
    return canvas.toDataURL("image/png");
  } finally {
    if (isBitmap && source && typeof source.close === "function") {
      source.close();
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

async function resolveImageBlob(dataUrl, srcUrl) {
  if (dataUrl) {
    const res = await fetch(dataUrl);
    if (!res.ok) {
      throw new Error("Failed to read image data URL.");
    }
    return res.blob();
  }

  if (!srcUrl) {
    throw new Error("No image source provided.");
  }

  // Fallback direct fetch inside offscreen document
  try {
    const res = await fetch(srcUrl, { credentials: "omit" });
    if (res.ok) {
      return await res.blob();
    }
  } catch (_err) {
    // Fall through to <img> CORS fallback
  }

  // Final fallback: draw via anonymous HTMLImageElement if server allows CORS headers
  const img = await loadImageElement(srcUrl, true);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext("2d", { alpha: true });
  ctx.drawImage(img, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) {
        resolve(b);
      } else {
        reject(new Error("Canvas export failed (possibly blocked by CORS)."));
      }
    }, "image/png");
  });
}

function loadImageElement(url, useCors) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image element."));
    img.src = url;
  });
}

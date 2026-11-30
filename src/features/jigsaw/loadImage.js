// Loads a File or URL, shrinks it to a sensible size, and returns a JPEG data URL.
// Shrinking keeps big phone photos fast, and the data stays in the browser.
export async function loadImage(source, maxSize = 1200) {
  const isFile = typeof source !== "string";
  const url = isFile ? URL.createObjectURL(source) : source;
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("That picture couldn't be opened."));
      el.src = url;
    });
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(img, 0, 0, width, height);
    return { src: canvas.toDataURL("image/jpeg", 0.88), width, height };
  } finally {
    if (isFile) URL.revokeObjectURL(url);
  }
}

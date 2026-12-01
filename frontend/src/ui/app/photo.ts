/**
 * A photo from the device, made ready for the core: decoded upright (the turn a camera notes in the file is
 * applied), scaled down to at most 1600 px, and written anew as JPEG. Writing it anew leaves every note of the
 * file behind (where it was taken, when, with what). Nothing leaves the browser here.
 */

/** Longest side of the photo that is sent, in px. */
export const PHOTO_SIDE = 1600;
/** What the core takes at most (3 MB). */
const PHOTO_BYTES = 3 * 1024 * 1024;

interface Decoded {
  source: CanvasImageSource;
  width: number;
  height: number;
  free: () => void;
}

/** Through an image element: every current browser turns the picture upright there, and draws it so. */
async function viaElement(file: Blob): Promise<Decoded> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error("empty image");
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, free: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

async function viaBitmap(file: Blob): Promise<Decoded> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  return { source: bitmap, width: bitmap.width, height: bitmap.height, free: () => bitmap.close() };
}

const toJpeg = (canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> => new Promise((done) => canvas.toBlob(done, "image/jpeg", quality));

/**
 * The photo as a JPEG of at most 1600 px, upright and without the notes of the file. Rejects with
 * `{code: "photo_unreadable"}` for a file the browser cannot show (not a picture, or a format it does not know),
 * and with `{code: "photo_too_large"}` when even the small picture is more than the core takes.
 */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  let decoded: Decoded;
  try {
    decoded = await viaElement(file);
  } catch {
    try {
      decoded = await viaBitmap(file);
    } catch {
      throw { code: "photo_unreadable" };
    }
  }
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(1, PHOTO_SIDE / Math.max(decoded.width, decoded.height));
    canvas.width = Math.max(1, Math.round(decoded.width * scale));
    canvas.height = Math.max(1, Math.round(decoded.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw { code: "photo_unreadable" };
    // JPEG has no see-through parts: they become white, not black.
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.7]) {
      const blob = await toJpeg(canvas, quality);
      if (!blob) throw { code: "photo_unreadable" };
      if (blob.size <= PHOTO_BYTES) return blob;
    }
    throw { code: "photo_too_large" };
  } finally {
    // The memory of the full picture goes back at once, not with the next clean-up of the browser.
    decoded.free();
    canvas.width = 0;
    canvas.height = 0;
  }
}

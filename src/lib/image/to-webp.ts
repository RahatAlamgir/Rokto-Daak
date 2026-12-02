/** Area of the source image to keep, in source pixels (as returned by react-easy-crop). */
export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const AVATAR_SIZE = 400;
/** The `avatars` bucket rejects files over 200 KB. */
const MAX_BYTES = 200 * 1024;

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
}

/**
 * Crops the image to a square, resizes it to 400×400 and encodes it as WebP.
 * Runs in the browser so we upload ~20–50 KB instead of a multi-megabyte photo.
 */
export async function cropToWebp(source: Blob, area: CropArea): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas_unsupported");

    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, area.x, area.y, area.width, area.height, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

    let blob = await canvasToBlob(canvas, 0.8);
    if (blob && blob.size > MAX_BYTES) blob = await canvasToBlob(canvas, 0.6);

    // Very old browsers silently return PNG when WebP encoding is unsupported.
    if (!blob || blob.type !== "image/webp" || blob.size > MAX_BYTES) {
      throw new Error("webp_failed");
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

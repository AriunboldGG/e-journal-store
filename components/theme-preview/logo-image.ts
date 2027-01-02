/** Browser side of the logo: decode, shrink, read pixels. Nothing is uploaded. */
import { extractColors } from "@/lib/store-theme/extract";
import { MAX_LOGO_URL_LENGTH } from "@/lib/store-theme/theme";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = src;
  });
}

function draw(image: HTMLImageElement, maxSide: number) {
  const width = image.naturalWidth || maxSide;
  const height = image.naturalHeight || maxSide;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("canvas");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

function colorsOfImage(image: HTMLImageElement) {
  const { canvas, context } = draw(image, 128);
  return extractColors(context.getImageData(0, 0, canvas.width, canvas.height).data);
}

export async function colorsOf(url: string): Promise<string[]> {
  return colorsOfImage(await loadImage(url));
}

/** The copy to keep (at most 512px) and the colours in it. */
export async function readLogo(file: File): Promise<{ logoUrl: string; colors: string[] }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    let logoUrl = "";
    // WebP keeps transparency and is small; browsers that cannot write it give PNG.
    for (const side of [512, 384, 256]) {
      logoUrl = draw(image, side).canvas.toDataURL("image/webp", 0.9);
      if (logoUrl.length <= MAX_LOGO_URL_LENGTH) break;
    }
    return { logoUrl, colors: colorsOfImage(image) };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// Free AI image generation via pollinations.ai (no key).
// Returns a data URI (base64) or null on failure — best-effort, must not
// fail the recipe generation.

const POLLINATIONS = "https://image.pollinations.ai/prompt";
const TIMEOUT_MS = 45000;

// description is a short ENGLISH description of the dish (the image model
// doesn't understand Bulgarian well, so we rely on an English description
// from Gemini).
export async function generateDishImage(
  description: string,
): Promise<string | null> {
  const prompt =
    `professional appetizing food photography, ${description}, ` +
    `beautifully plated, natural soft light, high detail, no text, no watermark`;

  const seed = Math.floor(Math.random() * 1_000_000);
  const url =
    `${POLLINATIONS}/${encodeURIComponent(prompt)}` +
    `?width=1280&height=720&nologo=true&seed=${seed}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      console.error("[ai] pollinations status:", res.status);
      return null;
    }
    const mime = res.headers.get("content-type") ?? "";
    if (!mime.startsWith("image/")) {
      console.error("[ai] pollinations върна не-изображение:", mime);
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch (err) {
    console.error("[ai] генерацията на снимка се провали:", err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

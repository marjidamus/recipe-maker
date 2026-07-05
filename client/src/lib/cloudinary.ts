const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const cloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

/**
 * Unsigned upload straight from the browser to Cloudinary.
 * Returns secure_url; no secret lives on the client (SPEC §5, hard rule).
 */
export async function uploadImage(file: File): Promise<string> {
  if (!cloudinaryConfigured) {
    throw new Error(
      "Cloudinary не е конфигуриран — попълни VITE_CLOUDINARY_CLOUD_NAME и VITE_CLOUDINARY_UPLOAD_PRESET.",
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData },
  );

  if (!res.ok) {
    throw new Error("Качването на снимката се провали.");
  }

  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}

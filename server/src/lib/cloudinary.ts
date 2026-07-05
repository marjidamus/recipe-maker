// Upload an image to Cloudinary via an unsigned preset (no secret) — the same
// mechanism as the client, but from the backend, for the AI-generated photo.
// Cloudinary accepts a data URI directly in the `file` field.

export async function uploadImageDataUri(dataUri: string): Promise<string> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) {
    throw new Error("Cloudinary не е конфигуриран в server/.env");
  }

  const form = new FormData();
  form.append("file", dataUri);
  form.append("upload_preset", preset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    { method: "POST", body: form },
  );
  if (!res.ok) {
    throw new Error(`Cloudinary upload ${res.status}`);
  }

  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}

import { Buffer } from "buffer";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export function parseProductGalleryInput(value: FormDataEntryValue | null, fileValues: FormDataEntryValue[]) {
  if (typeof value !== "string") return null;

  let existingImages: unknown;
  try {
    existingImages = JSON.parse(value);
  } catch {
    return null;
  }
  if (
    !Array.isArray(existingImages) ||
    !existingImages.every((image) => typeof image === "string" && image.trim().length > 0)
  ) {
    return null;
  }

  const uploads = fileValues.filter((file): file is File => file instanceof File && file.size > 0);
  if (
    fileValues.some((file) => !(file instanceof File)) ||
    uploads.some((file) => !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) ||
    uploads.reduce((total, file) => total + file.size, 0) > 18 * 1024 * 1024 ||
    existingImages.length + uploads.length > 10
  ) {
    return null;
  }

  const savedImages = existingImages.filter((image): image is string => typeof image === "string");
  return { existingImages: savedImages, uploads };
}

export async function uploadProductImage(image: File) {
  const buffer = Buffer.from(await image.arrayBuffer());
  return new Promise<string>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "products" }, (error, result) => {
        if (error) {
          reject(error);
        } else if (result?.secure_url) {
          resolve(result.secure_url);
        } else {
          reject(new Error("Cloudinary did not return an image URL."));
        }
      })
      .end(buffer);
  });
}

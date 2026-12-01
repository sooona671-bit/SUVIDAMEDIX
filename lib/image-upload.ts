const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

export async function getImageSizeWarning(
  file: File,
  recommendedWidth: number,
  recommendedHeight: number,
) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Images must be 4MB or smaller.");
  }

  const image = await createImageBitmap(file);
  const { width, height } = image;
  image.close();
  if (width < recommendedWidth || height < recommendedHeight) {
    return `This image is ${width}×${height}px. Recommended: ${recommendedWidth}×${recommendedHeight}px or larger for best sharpness.`;
  }
  return "";
}

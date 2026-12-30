// Encode once on the editor's device. Never replace the original file.
export async function uploadImages(file: File) {
  const data = new FormData();
  data.append('file', file);
  if (file.size < 100 * 1024 || !['image/jpeg', 'image/png'].includes(file.type)) return data;
  let bitmap: ImageBitmap | undefined;
  try {
    // Preserve animated PNGs as well as GIF and WebP animations.
    if (file.type === 'image/png' && (await file.text()).includes('acTL')) return data;
    const image = bitmap = await createImageBitmap(file);
    if (image.width <= 480 || image.height > image.width * 3) return data;
    const encode = (width: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = Math.max(1, Math.round(width * image.height / image.width));
      canvas.getContext('2d')!.drawImage(image, 0, 0, width, canvas.height);
      return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', .84));
    };
    const small = await encode(480);
    if (small?.type !== 'image/webp' || small.size >= Math.min(file.size, 160 * 1024)) return data;
    const width = Math.min(1440, image.width);
    const large = await encode(width);
    if (large?.type === 'image/webp' && large.size < Math.min(file.size, 640 * 1024)) {
      data.append('large', large, 'large.webp');
    } else if (image.width > width) return data;
    data.append('small', small, 'small.webp');
    data.append('width', String(width));
  } catch {
    // Keep the original on devices without canvas or WebP support.
  } finally {
    bitmap?.close();
  }
  return data;
}

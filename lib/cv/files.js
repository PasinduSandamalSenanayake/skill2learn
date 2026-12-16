/* Files in and out of the browser: downloads and the photo. */
import { clean } from './fonts.js';
import { jpegInfo } from './layout.js';

/** "Nimali Perera" and "CV.pdf" become "Nimali-Perera-CV.pdf". */
export function fileName(name, ending) {
  const slug = clean(name).replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return (slug ? slug + '-' : '') + ending;
}

export function download(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/** Crop to a 5:6 portrait and shrink, so drafts and PDFs stay small. */
export async function cropPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: w, naturalHeight: h } = image;
    const cropW = Math.min(w, (h * 5) / 6);
    const cropH = Math.min(h, (w * 6) / 5);
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 400, 480);
    ctx.imageSmoothingQuality = 'high';
    // Faces usually sit above the middle, so keep more of the top.
    ctx.drawImage(image, (w - cropW) / 2, (h - cropH) * 0.3, cropW, cropH, 0, 0, 400, 480);
    const data = canvas.toDataURL('image/jpeg', 0.88);
    if (!jpegInfo(data)) throw new Error('Photo could not be converted');
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

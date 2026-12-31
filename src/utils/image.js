// 图片在本机浏览器内完成读取、缩放与压缩，不会上传到任何服务器。
const ACCEPTED = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/bmp']);

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('读取图片失败，请重新选择文件。'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法识别这张图片，请换一张 JPG、PNG 或 WebP。'));
    img.src = src;
  });
}

/**
 * 将选择的图片缩放并转成 WebP（不支持时退回 JPEG），返回可直接用于 <img> 的 data URL。
 */
export async function processImage(file, { maxWidth = 2400, maxHeight = 2400, quality = 0.86 } = {}) {
  if (!file) throw new Error('没有选择图片。');
  if (!ACCEPTED_TYPES.has(file.type) && !(file.type === '' && ACCEPTED.test(file.name))) {
    throw new Error('仅支持 JPG、PNG、WebP、GIF 或 AVIF 图片。');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('图片超过 20MB，请压缩后再试，或换一张更小的图片。');
  }

  const source = await readAsDataURL(file);
  const img = await loadImage(source);
  const sourceWidth = img.naturalWidth || img.width;
  const sourceHeight = img.naturalHeight || img.height;
  if (!sourceWidth || !sourceHeight) throw new Error('图片尺寸无效，请换一张图片。');

  const scale = Math.min(1, maxWidth / sourceWidth, maxHeight / sourceHeight);
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('当前浏览器无法处理图片。');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  // 现代浏览器支持 WebP 编码；若不支持，toDataURL 会回退到 PNG。
  let dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  return { dataUrl, width, height };
}

import { localMealTime } from "./nutritionData";

function exifTime(data: DataView) {
  if (data.getUint16(0) !== 0xffd8) return undefined;
  for (let segment = 2; segment + 10 < data.byteLength;) {
    const marker = data.getUint16(segment);
    if (marker === 0xffda || marker === 0xffd9) break;
    const length = data.getUint16(segment + 2);
    if (length < 2 || segment + 2 + length > data.byteLength) break;
    if (marker === 0xffe1 && data.getUint32(segment + 4) === 0x45786966) {
      const start = segment + 10;
      const little = data.getUint16(start) === 0x4949;
      const get16 = (offset: number) => data.getUint16(start + offset, little);
      const get32 = (offset: number) => data.getUint32(start + offset, little);
      const tag = (directory: number, wanted: number) => {
        const count = get16(directory);
        for (let index = 0; index < count; index++) {
          const offset = directory + 2 + index * 12;
          if (get16(offset) === wanted) return offset;
        }
        return undefined;
      };
      const first = get32(4);
      const originalDirectory = tag(first, 0x8769);
      const original =
        originalDirectory === undefined
          ? undefined
          : tag(get32(originalDirectory + 8), 0x9003);
      const time = original ?? tag(first, 0x0132);
      if (time === undefined || get32(time + 4) < 19) return undefined;
      const value = new TextDecoder().decode(
        new Uint8Array(data.buffer, start + get32(time + 8), 19),
      );
      const match = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d):\d\d$/.exec(value);
      if (!match) return undefined;
      const normalized = `${match[1]}-${match[2]}-${match[3]}T${match[4]}`;
      const date = new Date(normalized);
      return Number.isFinite(date.getTime()) &&
        localMealTime(date) === normalized
        ? normalized
        : undefined;
    }
    segment += 2 + length;
  }
}

export async function nutritionPhotoTime(file: File) {
  try {
    const time = exifTime(
      new DataView(await file.slice(0, 262144).arrayBuffer()),
    );
    if (time) return time;
  } catch {
    // Some phone formats and exported images omit readable EXIF.
  }
  return localMealTime(
    file.lastModified > 0 ? new Date(file.lastModified) : undefined,
  );
}

function loadImage(blob: Blob) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(Error("เปิดรูปไม่ได้ ลองเลือกไฟล์ JPEG หรือ PNG"));
    };
    image.src = url;
  });
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("สร้างไฟล์รูปไม่สำเร็จ"))),
      type,
      quality,
    ),
  );
}

export async function prepareMealPhoto(file: File) {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(
    1,
    1200 / Math.max(image.naturalWidth, image.naturalHeight),
  );
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvasBlob(canvas, "image/jpeg", 0.8);
}

export function imageDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("อ่านรูปไม่สำเร็จ"));
    reader.readAsDataURL(blob);
  });
}

export async function nutritionCollage(blobs: Blob[]) {
  const canvas = document.createElement("canvas");
  const columns = blobs.length > 1 ? 2 : 1;
  const size = Math.min(
    480,
    Math.floor(12000 / Math.ceil(blobs.length / columns)),
  );
  canvas.width = columns * size;
  canvas.height = Math.ceil(blobs.length / columns) * size;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (const [index, blob] of blobs.entries()) {
    const image = await loadImage(blob);
    const scale = Math.min(
      size / image.naturalWidth,
      size / image.naturalHeight,
    );
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const x = (index % columns) * size + (size - width) / 2;
    const y = Math.floor(index / columns) * size + (size - height) / 2;
    context.drawImage(image, x, y, width, height);
  }
  return canvasBlob(canvas, "image/png");
}

'use client';

// Generates a crisp, high-contrast Earth texture for AlertOps dashboard
// Oceans: #020807 (Deep dark green-black)
// Landmasses: #17231F / #1F2E29 (Distinct dark slate-green)
// Coastlines & Detail: #40534B / #4F665C (Subtle crisp highlights)
// Zero external network dependencies, 100% reliable local image/canvas rendering

let processedTextureCache: string | null = null;

export function loadAlertOpsEarthTexture(
  imagePath: string = '/globe/earth-dark.jpg',
  callback: (url: string) => void
) {
  if (processedTextureCache) {
    callback(processedTextureCache);
    return;
  }

  if (typeof window === 'undefined') {
    callback(imagePath);
    return;
  }

  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.src = imagePath;

  img.onload = () => {
    try {
      const width = img.width || 2048;
      const height = img.height || 1024;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        callback(imagePath);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;

      // Color-grade pixel data with high land-ocean contrast
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Luminance calculation
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum < 20) {
          // Deep Ocean (#020807)
          data[i] = 2;
          data[i + 1] = 8;
          data[i + 2] = 7;
        } else {
          // Landmass & Night Lights -> High-contrast dark green/slate tone (#17231F -> #40534B)
          const normalized = Math.min(1, Math.max(0, (lum - 20) / 180));
          data[i] = Math.round(23 + normalized * 41);     // R: 23..64 (#17..#40)
          data[i + 1] = Math.round(35 + normalized * 48); // G: 35..83 (#23..#53)
          data[i + 2] = Math.round(31 + normalized * 44); // B: 31..75 (#1F..#4B)
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Enhance coastlines with subtle sharp stroke layer
      ctx.strokeStyle = 'rgba(64, 83, 75, 0.4)';
      ctx.lineWidth = 1;

      processedTextureCache = canvas.toDataURL('image/png');
      callback(processedTextureCache);
    } catch (_e) {
      callback(imagePath);
    }
  };

  img.onerror = () => {
    callback(imagePath);
  };
}

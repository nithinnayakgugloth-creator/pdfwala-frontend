const MIME_TYPES = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  
  function validateImage(file) {
    if (!file) throw new Error("Please select an image.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Only JPG, JPEG, PNG and WebP images are supported.");
    }
  }
  
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
  
      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };
  
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read this image."));
      };
  
      image.src = url;
    });
  }
  
  function canvasToBlob(canvas, mimeType, quality = 0.9) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Image processing failed. Try another format."));
            return;
          }
          resolve(blob);
        },
        mimeType,
        quality
      );
    });
  }
  
  function createCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    return canvas;
  }
  
  function getOutputName(file, extension) {
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return `${baseName}-processed.${extension}`;
  }
  
  export async function compressImage(
    file,
    { quality = 75, maxWidth = 2000, format = "jpeg" } = {}
  ) {
    validateImage(file);
  
    const image = await loadImage(file);
    const scale = Math.min(1, Number(maxWidth) / image.width);
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);
  
    const canvas = createCanvas(width, height);
    const context = canvas.getContext("2d");
  
    if (format !== "png") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }
  
    context.drawImage(image, 0, 0, width, height);
  
    const extension = format === "jpeg" ? "jpg" : format;
    const blob = await canvasToBlob(
      canvas,
      MIME_TYPES[format],
      Number(quality) / 100
    );
  
    return {
      blob,
      fileName: getOutputName(file, extension),
      width,
      height,
    };
  }
  
  export async function convertImage(
    file,
    { format = "png", quality = 90 } = {}
  ) {
    validateImage(file);
  
    const image = await loadImage(file);
    const canvas = createCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
  
    if (format !== "png") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
  
    context.drawImage(image, 0, 0);
  
    const extension = format === "jpeg" ? "jpg" : format;
    const blob = await canvasToBlob(
      canvas,
      MIME_TYPES[format],
      Number(quality) / 100
    );
  
    return {
      blob,
      fileName: getOutputName(file, extension),
      width: image.width,
      height: image.height,
    };
  }
  
  export async function cropImage(
    file,
    { x = 0, y = 0, width = 100, height = 100, format = "png", quality = 90 } = {}
  ) {
    validateImage(file);
  
    const image = await loadImage(file);
  
    const sourceX = Math.round((Number(x) / 100) * image.width);
    const sourceY = Math.round((Number(y) / 100) * image.height);
    const sourceWidth = Math.round((Number(width) / 100) * image.width);
    const sourceHeight = Math.round((Number(height) / 100) * image.height);
  
    if (
      sourceWidth <= 0 ||
      sourceHeight <= 0 ||
      sourceX < 0 ||
      sourceY < 0 ||
      sourceX + sourceWidth > image.width ||
      sourceY + sourceHeight > image.height
    ) {
      throw new Error("Invalid crop area. Check the crop percentages.");
    }
  
    const canvas = createCanvas(sourceWidth, sourceHeight);
    const context = canvas.getContext("2d");
  
    if (format !== "png") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
  
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      sourceWidth,
      sourceHeight
    );
  
    const extension = format === "jpeg" ? "jpg" : format;
    const blob = await canvasToBlob(
      canvas,
      MIME_TYPES[format],
      Number(quality) / 100
    );
  
    return {
      blob,
      fileName: getOutputName(file, `cropped.${extension}`),
      width: sourceWidth,
      height: sourceHeight,
    };
  }
  
  export async function makePassportPhoto(
    file,
    { widthMm = 35, heightMm = 45, dpi = 300, background = "#ffffff" } = {}
  ) {
    validateImage(file);
  
    const image = await loadImage(file);
    const outputWidth = Math.round((Number(widthMm) / 25.4) * Number(dpi));
    const outputHeight = Math.round((Number(heightMm) / 25.4) * Number(dpi));
  
    if (
      !Number.isFinite(outputWidth) ||
      !Number.isFinite(outputHeight) ||
      outputWidth < 1 ||
      outputHeight < 1 ||
      outputWidth > 6000 ||
      outputHeight > 6000
    ) {
      throw new Error("Invalid passport photo dimensions.");
    }
  
    const canvas = createCanvas(outputWidth, outputHeight);
    const context = canvas.getContext("2d");
  
    context.fillStyle = background;
    context.fillRect(0, 0, outputWidth, outputHeight);
  
    // Center-crop to fill the selected passport photo dimensions.
    const targetRatio = outputWidth / outputHeight;
    const imageRatio = image.width / image.height;
  
    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = image.width;
    let sourceHeight = image.height;
  
    if (imageRatio > targetRatio) {
      sourceWidth = image.height * targetRatio;
      sourceX = (image.width - sourceWidth) / 2;
    } else {
      sourceHeight = image.width / targetRatio;
      sourceY = (image.height - sourceHeight) / 2;
    }
  
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      outputWidth,
      outputHeight
    );
  
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.95);
  
    return {
      blob,
      fileName: getOutputName(file, "passport.jpg"),
      width: outputWidth,
      height: outputHeight,
    };
  }
  
  export function downloadImageResult(result) {
    if (!result?.blob) {
      throw new Error("No processed image is available.");
    }
  
    const url = URL.createObjectURL(result.blob);
    const anchor = document.createElement("a");
  
    anchor.href = url;
    anchor.download = result.fileName || "processed-image";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
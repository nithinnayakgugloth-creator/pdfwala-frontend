import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function validateImages(files) {
  if (!files?.length) throw new Error("Select at least one image.");

  for (const file of files) {
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      throw new Error("Please select JPG, JPEG or PNG images.");
    }
  }
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function imagesToPdf(files, options = {}) {
  validateImages(files);

  const pdf = await PDFDocument.create();
  const pageSize = options.pageSize || "a4";
  const margin = Number(options.margin ?? 24);

  const sizes = {
    a4: [595.28, 841.89],
    letter: [612, 792],
    original: null,
  };

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const image = file.type === "image/png"
      ? await pdf.embedPng(bytes)
      : await pdf.embedJpg(bytes);

    let pageWidth;
    let pageHeight;

    if (pageSize === "original") {
      pageWidth = image.width;
      pageHeight = image.height;
    } else {
      [pageWidth, pageHeight] = sizes[pageSize] || sizes.a4;
    }

    const page = pdf.addPage([pageWidth, pageHeight]);
    const availableWidth = Math.max(1, pageWidth - margin * 2);
    const availableHeight = Math.max(1, pageHeight - margin * 2);
    const scale = Math.min(
      availableWidth / image.width,
      availableHeight / image.height
    );

    const width = image.width * scale;
    const height = image.height * scale;

    page.drawImage(image, {
      x: (pageWidth - width) / 2,
      y: (pageHeight - height) / 2,
      width,
      height,
    });
  }

  const bytes = await pdf.save();
  return new Blob([bytes], { type: "application/pdf" });
}

export async function pdfToImages(file, options = {}) {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please select a valid PDF file.");
  }

  const scale = Math.min(4, Math.max(0.5, Number(options.scale || 2)));
  const format = options.format === "jpeg" ? "jpeg" : "png";
  const quality = Math.min(1, Math.max(0.1, Number(options.quality || 90) / 100));
  const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";

  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const zip = new JSZip();

  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { alpha: format === "png" });

      if (!context) {
        throw new Error("Your browser could not create an image canvas.");
      }

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      if (format === "jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (output) => {
            if (output) resolve(output);
            else reject(new Error(`Could not export PDF page ${pageNumber}.`));
          },
          mimeType,
          quality
        );
      });

      const extension = format === "jpeg" ? "jpg" : "png";
      zip.file(`page-${String(pageNumber).padStart(3, "0")}.${extension}`, blob);

      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    return {
      blob: zipBlob,
      fileName: `${file.name.replace(/\.pdf$/i, "")}-images.zip`,
      pageCount: pdf.numPages,
    };
  } finally {
    await pdf.destroy();
  }
}

export function downloadConversionResult(blob, fileName) {
  if (!(blob instanceof Blob)) {
    throw new Error("There is no conversion result to download.");
  }
  downloadBlob(blob, fileName);
}
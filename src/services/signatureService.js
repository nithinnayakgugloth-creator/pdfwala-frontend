import { PDFDocument } from "pdf-lib";

export async function addVisibleSignature(file, signatureDataUrl, options = {}) {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please upload a valid PDF file.");
  }

  if (!signatureDataUrl || !signatureDataUrl.startsWith("data:image/png;base64,")) {
    throw new Error("Create or type your signature first.");
  }

  const pdf = await PDFDocument.load(await file.arrayBuffer());
  const pages = pdf.getPages();

  const pageNumber = Number(options.pageNumber || 1);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pages.length) {
    throw new Error(`Choose a page between 1 and ${pages.length}.`);
  }

  const page = pages[pageNumber - 1];
  const { width: pageWidth, height: pageHeight } = page.getSize();

  const signature = await pdf.embedPng(signatureDataUrl);
  const signatureWidth = Math.max(40, Number(options.width || 180));
  const signatureHeight = (signature.height / signature.width) * signatureWidth;

  const xPercent = Math.min(100, Math.max(0, Number(options.x ?? 10)));
  const yPercent = Math.min(100, Math.max(0, Number(options.y ?? 75)));

  const x = (xPercent / 100) * pageWidth;
  const topY = (yPercent / 100) * pageHeight;
  const y = pageHeight - topY - signatureHeight;

  if (
    x + signatureWidth > pageWidth ||
    y < 0 ||
    signatureHeight > pageHeight
  ) {
    throw new Error("The signature does not fit on this page. Adjust its position or width.");
  }

  page.drawImage(signature, {
    x,
    y,
    width: signatureWidth,
    height: signatureHeight,
  });

  const bytes = await pdf.save();
  return new Blob([bytes], { type: "application/pdf" });
}

export function downloadSignedPdf(blob, originalName) {
  if (!(blob instanceof Blob)) {
    throw new Error("No signed PDF is ready to download.");
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${originalName.replace(/\.pdf$/i, "")}-signed.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
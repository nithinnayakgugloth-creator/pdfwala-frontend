import { PDFDocument } from "pdf-lib";

export async function optimizePdfLosslessly(file) {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please select a valid PDF file.");
  }

  if (file.size > 100 * 1024 * 1024) {
    throw new Error("The PDF must be 100 MB or smaller.");
  }

  let pdf;

  try {
    pdf = await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });
  } catch {
    throw new Error(
      "Could not open this PDF. It may be encrypted, damaged, or unsupported."
    );
  }

  const pageCount = pdf.getPageCount();

  if (pageCount === 0) {
    throw new Error("This PDF does not contain any pages.");
  }

  const bytes = await pdf.save({
    useObjectStreams: true,
    addDefaultPage: false,
    objectsPerTick: 50,
  });

  const blob = new Blob([bytes], { type: "application/pdf" });

  return {
    blob,
    fileName: `${file.name.replace(/\.pdf$/i, "")}-optimized.pdf`,
    originalSize: file.size,
    optimizedSize: blob.size,
    pageCount,
    savedBytes: file.size - blob.size,
  };
}

export function downloadOptimizedPdf(result) {
  if (!result?.blob) {
    throw new Error("No optimized PDF is ready.");
  }

  const url = URL.createObjectURL(result.blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = result.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
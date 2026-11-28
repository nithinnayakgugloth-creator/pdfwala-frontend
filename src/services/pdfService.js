
import { PDFDocument, degrees, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";

export function validatePdf(file) {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please select a valid PDF file.");
  }
}

export async function loadPdf(file) {
  validatePdf(file);

  try {
    return await PDFDocument.load(await file.arrayBuffer());
  } catch {
    throw new Error(
      "Cannot open this PDF. It may be damaged, encrypted or unsupported."
    );
  }
}

function result(bytes, filename, type = "application/pdf") {
  return {
    blob: new Blob([bytes], { type }),
    filename
  };
}

export async function mergePDF(files) {
  if (!files || files.length < 2) {
    throw new Error("Select at least two PDF files.");
  }

  const output = await PDFDocument.create();

  for (const file of files) {
    const source = await loadPdf(file);
    const pages = await output.copyPages(
      source,
      source.getPageIndices()
    );

    pages.forEach(page => output.addPage(page));
  }

  return result(await output.save(), "merged.pdf");
}

export async function splitPDF(file) {
  const source = await loadPdf(file);
  const zip = new JSZip();

  if (source.getPageCount() === 0) {
    throw new Error("The PDF contains no pages.");
  }

  for (let index = 0; index < source.getPageCount(); index++) {
    const output = await PDFDocument.create();
    const [page] = await output.copyPages(source, [index]);

    output.addPage(page);

    const bytes = await output.save();

    zip.file(
      `page-${String(index + 1).padStart(3, "0")}.pdf`,
      bytes
    );
  }

  const blob = await zip.generateAsync({ type: "blob" });

  return { blob, filename: "split-pages.zip" };
}

export async function extractPDFPages(file, pageNumbers) {
  const source = await loadPdf(file);
  const output = await PDFDocument.create();

  const indices = [...new Set(pageNumbers)]
    .map(Number)
    .filter(number =>
      Number.isInteger(number) &&
      number >= 1 &&
      number <= source.getPageCount()
    )
    .map(number => number - 1);

  if (!indices.length) {
    throw new Error("Enter valid page numbers.");
  }

  const pages = await output.copyPages(source, indices);
  pages.forEach(page => output.addPage(page));

  return result(await output.save(), "extracted-pages.pdf");
}

export async function rotatePDF(file, angle, pageNumbers = []) {
  const source = await loadPdf(file);

  if (![90, 180, 270].includes(Number(angle))) {
    throw new Error("Choose 90, 180 or 270 degrees.");
  }

  const selected = pageNumbers.length
    ? new Set(pageNumbers.map(Number))
    : null;

  source.getPages().forEach((page, index) => {
    if (!selected || selected.has(index + 1)) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + Number(angle)) % 360));
    }
  });

  return result(await source.save(), "rotated.pdf");
}

export async function addPageNumbers(file, options = {}) {
  const document = await loadPdf(file);
  const font = await document.embedFont(StandardFonts.Helvetica);
  const pages = document.getPages();

  const position = options.position || "bottom-center";
  const start = Number(options.start || 1);
  const size = Number(options.fontSize || 10);

  if (!Number.isInteger(start) || start < 1) {
    throw new Error("Starting page number must be a positive integer.");
  }

  if (!Number.isFinite(size) || size < 6 || size > 36) {
    throw new Error("Font size must be between 6 and 36.");
  }

  pages.forEach((page, index) => {
    const { width, height } = page.getSize();
    const text = String(start + index);
    const textWidth = font.widthOfTextAtSize(text, size);

    let x = (width - textWidth) / 2;
    let y = 18;

    if (position.includes("top")) y = height - 25;
    if (position.includes("left")) x = 25;
    if (position.includes("right")) x = width - textWidth - 25;

    page.drawText(text, {
      x,
      y,
      size,
      font,
      color: rgb(0.25, 0.25, 0.25)
    });
  });

  return result(await document.save(), "numbered.pdf");
}

export async function saveResult(fileResult) {
  if (!fileResult?.blob || !fileResult?.filename) {
    throw new Error("No valid output file was generated.");
  }

  const url = URL.createObjectURL(fileResult.blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileResult.filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

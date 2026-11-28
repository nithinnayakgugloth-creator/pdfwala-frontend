
import { useEffect, useState } from "react";
import {
  FileImage,
  FileText,
  Upload,
  Download,
  RefreshCw,
  CheckCircle,
} from "lucide-react";

import {
  imagesToPdf,
  pdfToImages,
  downloadConversionResult,
} from "../services/conversionService";

import { uploadFile } from "../services/api";

// --------------------------------------------------
// SUPPORTED CONVERSION TOOLS
// --------------------------------------------------

const CONVERSION_TOOL_IDS = [
  "jpg-to-pdf",
  "pdf-to-jpg",
  "pdf-to-word",
  "pdf-to-excel",
  "pdf-to-powerpoint",
  "pdf-to-html",
];

export function isConversionTool(toolId) {
  return CONVERSION_TOOL_IDS.includes(toolId);
}

// --------------------------------------------------
// CONVERSION CONFIGURATION
// --------------------------------------------------

const PDF_CONVERSIONS = {
  "pdf-to-word": {
    endpoint: "/api/pdf-to-word",
    filename: "PDFWALA_Converted.docx",
    description: "PDF converted into a Word document.",
    button: "Convert to Word",
    title: "PDF to Word",
    subtitle: "Convert PDF documents into editable Word files.",
    note: "Text extraction is supported. Original formatting and images may not be preserved exactly.",
    privacy:
      "Your PDF is uploaded to the PDFWALA backend for Word conversion.",
  },

  "pdf-to-excel": {
    endpoint: "/api/pdf-to-excel",
    filename: "PDFWALA_Converted.xlsx",
    description: "PDF tables converted into an Excel workbook.",
    button: "Convert to Excel",
    title: "PDF to Excel",
    subtitle: "Extract tables from PDF documents into Excel workbooks.",
    note: "This conversion extracts identifiable tables. PDFs without extractable tables cannot be converted.",
    privacy:
      "Your PDF is uploaded to the PDFWALA backend for Excel conversion.",
  },

  "pdf-to-powerpoint": {
    endpoint: "/api/pdf-to-powerpoint",
    filename: "PDFWALA_Converted.pptx",
    description: "PDF converted into a PowerPoint presentation.",
    button: "Convert to PowerPoint",
    title: "PDF to PowerPoint",
    subtitle: "Convert PDF documents into PowerPoint presentations.",
    note: "The resulting slides depend on the existing PDF-to-PowerPoint processor. Original layout may not be preserved exactly.",
    privacy:
      "Your PDF is uploaded to the PDFWALA backend for PowerPoint conversion.",
  },

  "pdf-to-html": {
    endpoint: "/api/pdf-to-html",
    filename: "PDFWALA_Converted.html",
    description: "PDF text converted into an HTML document.",
    button: "Convert to HTML",
    title: "PDF to HTML",
    subtitle: "Convert PDF text into an HTML document.",
    note: "Text extraction is supported. Original PDF images and layout are not preserved by the current processor.",
    privacy:
      "Your PDF is uploaded to the PDFWALA backend for HTML conversion.",
  },
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function ConversionToolPage({ tool }) {
  const toolId = tool?.id || "";

  const isJpgToPdf = toolId === "jpg-to-pdf";
  const isPdfToJpg = toolId === "pdf-to-jpg";

  const backendConfig = PDF_CONVERSIONS[toolId];
  const isBackendConversion = Boolean(backendConfig);

  const isPdfConversion = isPdfToJpg || isBackendConversion;

  const [files, setFiles] = useState([]);
  const [pageSize, setPageSize] = useState("a4");
  const [margin, setMargin] = useState(24);
  const [format, setFormat] = useState("png");
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(90);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Clear old results when the selected tool or settings change.
  useEffect(() => {
    setResult(null);
    setError("");
  }, [toolId, files, pageSize, margin, format, scale, quality]);

  // ------------------------------------------------
  // FILE VALIDATION
  // ------------------------------------------------

  function handleFiles(event) {
    const selected = Array.from(event.target.files || []);

    // Allow selecting the same file again.
    event.target.value = "";

    if (!selected.length) {
      return;
    }

    if (isJpgToPdf) {
      const allowedImageExtensions = ["jpg", "jpeg", "png"];

      const invalid = selected.find((file) => {
        const extension = file.name.split(".").pop().toLowerCase();

        return (
          !allowedImageExtensions.includes(extension) ||
          !["image/jpeg", "image/png"].includes(file.type)
        );
      });

      if (invalid) {
        setError("Only JPG, JPEG and PNG images are supported.");
        return;
      }
    } else {
      const pdfFile = selected[0];

      const isPdf =
        pdfFile.type === "application/pdf" ||
        pdfFile.name.toLowerCase().endsWith(".pdf");

      if (selected.length !== 1 || !isPdf) {
        setError("Select exactly one PDF file.");
        return;
      }
    }

    setFiles(selected);
    setResult(null);
    setError("");
  }

  // ------------------------------------------------
  // BACKEND PDF CONVERSION
  // ------------------------------------------------

  async function processBackendConversion() {
    const response = await uploadFile(
      backendConfig.endpoint,
      [files[0]],
      {},
      "file"
    );

    const blob = await response.blob();

    if (!blob.size) {
      throw new Error("The server returned an empty file.");
    }

    setResult({
      blob,
      fileName: backendConfig.filename,
      description: backendConfig.description,
    });
  }

  // ------------------------------------------------
  // PROCESS CONVERSION
  // ------------------------------------------------

  async function processFiles() {
    if (!files.length) {
      setError("Please select your file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // JPG / PNG to PDF - Browser processing
      if (isJpgToPdf) {
        const blob = await imagesToPdf(files, {
          pageSize,
          margin,
        });

        setResult({
          blob,
          fileName: "PDFWALA_Images_To_PDF.pdf",
          description: `${files.length} image(s) converted into one PDF.`,
        });
      }

      // PDF to Word / Excel / PowerPoint / HTML - Backend
      else if (isBackendConversion) {
        await processBackendConversion();
      }

      // PDF to JPG / PNG - Browser processing
      else if (isPdfToJpg) {
        const converted = await pdfToImages(files[0], {
          format,
          scale,
          quality,
        });

        setResult({
          ...converted,
          description: `${converted.pageCount} PDF page(s) exported.`,
        });
      }

      else {
        throw new Error("Unsupported conversion tool.");
      }
    } catch (err) {
      setError(err.message || "Conversion failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ------------------------------------------------
  // DOWNLOAD RESULT
  // ------------------------------------------------

  function downloadResult() {
    if (!result?.blob) {
      setError("No converted file is available.");
      return;
    }

    try {
      downloadConversionResult(
        result.blob,
        result.fileName
      );
    } catch (err) {
      setError(err.message || "Unable to download the file.");
    }
  }

  // ------------------------------------------------
  // RESET
  // ------------------------------------------------

  function reset() {
    setFiles([]);
    setResult(null);
    setError("");

    setPageSize("a4");
    setMargin(24);
    setFormat("png");
    setScale(2);
    setQuality(90);
  }

  // ------------------------------------------------
  // PAGE CONTENT
  // ------------------------------------------------

  const pageTitle = isJpgToPdf
    ? "JPG to PDF"
    : isPdfToJpg
      ? "PDF to JPG"
      : backendConfig?.title || "PDF Conversion";

  const pageDescription = isJpgToPdf
    ? "Combine JPG and PNG images into a single PDF document."
    : isPdfToJpg
      ? "Convert PDF pages into JPG or PNG images."
      : backendConfig?.subtitle || "Convert your PDF document.";

  const buttonText = isJpgToPdf
    ? "Convert to PDF"
    : isPdfToJpg
      ? "Convert to Images"
      : backendConfig?.button || "Convert now";

  return (
    <main className="conversion-page">

      {/* PAGE HEADER */}

      <header className="conversion-heading">
        <div className="conversion-icon">
          {isJpgToPdf ? (
            <FileText size={28} />
          ) : (
            <FileImage size={28} />
          )}
        </div>

        <div>
          <h1>{pageTitle}</h1>
          <p>{pageDescription}</p>
        </div>
      </header>

      {/* MAIN WORKSPACE */}

      <section className="conversion-workspace">

        <div className="conversion-main">

          {/* FILE UPLOAD */}

          <label className="conversion-upload">
            <Upload size={34} />

            <strong>
              {files.length
                ? `${files.length} file(s) selected`
                : isJpgToPdf
                  ? "Choose JPG or PNG images"
                  : "Choose a PDF file"}
            </strong>

            <span>
              {isJpgToPdf
                ? "You can select multiple images."
                : "Select one PDF document."}
            </span>

            <input
              type="file"
              multiple={isJpgToPdf}
              accept={
                isJpgToPdf
                  ? "image/jpeg,image/png,.jpg,.jpeg,.png"
                  : "application/pdf,.pdf"
              }
              onChange={handleFiles}
            />
          </label>

          {/* SELECTED FILES */}

          {files.length > 0 && (
            <div className="conversion-file-list">
              {files.map((file, index) => (
                <div
                  className="conversion-file"
                  key={`${file.name}-${index}`}
                >
                  {isJpgToPdf ? (
                    <FileImage size={19} />
                  ) : (
                    <FileText size={19} />
                  )}

                  <span>{file.name}</span>

                  <small>
                    {(file.size / 1024).toFixed(1)} KB
                  </small>
                </div>
              ))}
            </div>
          )}

          {/* CONVERSION RESULT */}

          {result && (
            <div className="conversion-result">
              <CheckCircle size={22} />

              <div>
                <strong>Conversion complete</strong>
                <p>{result.description}</p>
                <small>{result.fileName}</small>
              </div>
            </div>
          )}

          {/* ERROR MESSAGE */}

          {error && (
            <div className="conversion-error">
              {error}
            </div>
          )}

        </div>

        {/* SETTINGS PANEL */}

        <aside className="conversion-settings">

          <h2>Conversion settings</h2>

          {/* JPG TO PDF SETTINGS */}

          {isJpgToPdf ? (
            <>
              <label>
                PDF page size

                <select
                  value={pageSize}
                  onChange={(event) =>
                    setPageSize(event.target.value)
                  }
                >
                  <option value="a4">A4</option>
                  <option value="letter">US Letter</option>
                  <option value="original">Image dimensions</option>
                </select>
              </label>

              <label>
                Page margin (PDF points)

                <input
                  type="number"
                  min="0"
                  max="100"
                  value={margin}
                  onChange={(event) =>
                    setMargin(Number(event.target.value))
                  }
                />
              </label>

              <p className="conversion-note">
                Multiple images will be combined into one PDF document.
              </p>
            </>
          ) : null}

          {/* PDF TO JPG SETTINGS */}

          {isPdfToJpg ? (
            <>
              <label>
                Output format

                <select
                  value={format}
                  onChange={(event) =>
                    setFormat(event.target.value)
                  }
                >
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG / JPEG</option>
                </select>
              </label>

              <label>
                Render quality / scale

                <select
                  value={scale}
                  onChange={(event) =>
                    setScale(Number(event.target.value))
                  }
                >
                  <option value="1">Standard (1×)</option>
                  <option value="1.5">Good (1.5×)</option>
                  <option value="2">High (2×)</option>
                  <option value="3">Very high (3×)</option>
                  <option value="4">Maximum (4×)</option>
                </select>
              </label>

              {format === "jpeg" && (
                <label>
                  JPG quality: {quality}%

                  <input
                    type="range"
                    min="40"
                    max="100"
                    value={quality}
                    onChange={(event) =>
                      setQuality(Number(event.target.value))
                    }
                  />
                </label>
              )}

              <p className="conversion-note">
                Each PDF page is saved as a separate image inside a ZIP file.
              </p>
            </>
          ) : null}

          {/* BACKEND CONVERSION SETTINGS */}

          {isBackendConversion && (
            <p className="conversion-note">
              {backendConfig.note}
            </p>
          )}

          {/* CONVERT BUTTON */}

          <button
            className="conversion-primary"
            onClick={processFiles}
            disabled={!files.length || loading}
          >
            {loading ? (
              <>
                <RefreshCw
                  className="conversion-spin"
                  size={18}
                />
                Converting...
              </>
            ) : (
              buttonText
            )}
          </button>

          {/* DOWNLOAD BUTTON */}

          {result && (
            <button
              className="conversion-download"
              onClick={downloadResult}
            >
              <Download size={18} />
              Download result
            </button>
          )}

          {/* RESET BUTTON */}

          <button
            className="conversion-reset"
            onClick={reset}
            disabled={loading}
          >
            Reset
          </button>

          {/* PRIVACY INFORMATION */}

          <p className="conversion-privacy">
            {isBackendConversion
              ? backendConfig.privacy
              : "Files are processed locally in your browser and are not uploaded to the PDFWALA server."}
          </p>

        </aside>
      </section>
    </main>
  );
}

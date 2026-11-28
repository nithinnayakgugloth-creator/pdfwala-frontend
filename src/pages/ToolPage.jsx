
import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  CheckCircle2,
  Download,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

import { tools } from "../utils/tools";
import FileUpload from "../components/FileUpload";
import ToolLayout from "../components/ToolLayout";
import { uploadFile } from "../services/api";

import {
  mergePDF,
  splitPDF,
  extractPDFPages,
  rotatePDF,
  addPageNumbers,
  saveResult,
} from "../services/pdfService";

// --------------------------------------------------
// SUPPORTED OPERATIONS
// --------------------------------------------------

const localOperations = new Set([
  "merge-pdf",
  "split-pdf",
  "extract-pdf",
  "rotate-pdf",
  "page-numbering",
]);

const backendOperations = new Set([
  "compress-pdf",
  "protect-pdf",
  "unlock-pdf",
  "validate-signature",
  "repair-pdf",
  "edit-metadata",
  "compare-pdf",
  "pdf-to-png",
  "resize-pdf",
  "crop-pdf",
  
]);

const securityOperations = new Set([
  "protect-pdf",
  "unlock-pdf",
  "validate-signature",
]);

const securityEndpoints = {
  "protect-pdf": "/api/protect",
  "unlock-pdf": "/api/unlock",
  "validate-signature": "/api/validate-signature",
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function ToolPage() {
  const { toolId } = useParams();

  const tool = tools.find((item) => item.id === toolId);

  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState("");
  const [angle, setAngle] = useState("90");
  const [position, setPosition] = useState("bottom-center");
  const [start, setStart] = useState("1");
  const [fontSize, setFontSize] = useState("10");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [output, setOutput] = useState(null);
  const [metadata, setMetadata] = useState({
    title: "",
    author: "",
    subject: "",
    keywords: "",
    creator: "",
    producer: "",
  });
  
  const [pageSize, setPageSize] = useState("A4");
  const [dpi, setDpi] = useState("200");
  
  const [margins, setMargins] = useState({
    left: "20",
    top: "20",
    right: "20",
    bottom: "20",
  });

  if (!tool) {
    return (
      <ToolLayout
        title="Tool not found"
        description="This tool does not exist."
      >
        <p>Please return to All Tools and select a valid tool.</p>
      </ToolLayout>
    );
  }

  const local = localOperations.has(tool.id);
  const backend = backendOperations.has(tool.id);
  const isSecurityTool = securityOperations.has(tool.id);
  const multiple =
  tool.id === "merge-pdf" ||
  tool.id === "compare-pdf";

 

  // ------------------------------------------------
  // PAGE NUMBER VALIDATION
  // ------------------------------------------------

  function getPageNumbers() {
    if (!pages.trim()) return [];

    const values = pages.split(",").flatMap((part) => {
      const trimmed = part.trim();

      if (trimmed.includes("-")) {
        const range = trimmed.split("-");

        if (range.length !== 2) {
          throw new Error("Invalid page range. Example: 1-3,5");
        }

        const [a, b] = range.map(Number);

        if (
          !Number.isInteger(a) ||
          !Number.isInteger(b) ||
          a < 1 ||
          b < a
        ) {
          throw new Error("Invalid page range. Example: 1-3,5");
        }

        if (b - a > 500) {
          throw new Error("Page range is too large.");
        }

        return Array.from(
          { length: b - a + 1 },
          (_, index) => a + index
        );
      }

      const value = Number(trimmed);

      if (!Number.isInteger(value) || value < 1) {
        throw new Error("Enter valid positive page numbers.");
      }

      return [value];
    });

    return [...new Set(values)];
  }

  // ------------------------------------------------
  // SECURITY OPERATION
  // ------------------------------------------------

  async function processSecurityTool() {
    if (tool.id === "protect-pdf") {
      if (password.length < 6) {
        throw new Error("Password must contain at least 6 characters.");
      }

      if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
      }
    }

    if (tool.id === "unlock-pdf" && !password) {
      throw new Error("Enter the password of the protected PDF.");
    }

    const fields =
      tool.id === "validate-signature"
        ? {}
        : { password };

    const response = await uploadFile(
      securityEndpoints[tool.id],
      [files[0]],
      fields,
      "file"
    );

    if (tool.id === "validate-signature") {
      const report = await response.json();

      setOutput({
        kind: "signature-report",
        report,
      });

      return;
    }

    const blob = await response.blob();

    if (!blob.size) {
      throw new Error("The server returned an empty PDF.");
    }

    setOutput({
      kind: "file",
      blob,
      filename:
        tool.id === "protect-pdf"
          ? "PDFWALA_Protected.pdf"
          : "PDFWALA_Unlocked.pdf",
    });
  }

  // ------------------------------------------------
  // MAIN PROCESSING
  // ------------------------------------------------
  async function processAdvancedTool() {
    const endpoints = {
      "repair-pdf": "/api/repair",
      "edit-metadata": "/api/edit-metadata",
      "compare-pdf": "/api/compare",
      "pdf-to-png": "/api/pdf-to-png",
      "resize-pdf": "/api/resize",
      "crop-pdf": "/api/crop",
    };
  
    const endpoint = endpoints[tool.id];
  
    if (!endpoint) {
      throw new Error("Unsupported advanced PDF tool.");
    }
  
    let fields = {};
  
    if (tool.id === "edit-metadata") {
      fields = Object.fromEntries(
        Object.entries(metadata).filter(([, value]) => value.trim())
      );
  
      if (!Object.keys(fields).length) {
        throw new Error("Enter at least one metadata field.");
      }
    }
  
    if (tool.id === "pdf-to-png") {
      fields = { dpi };
    }
  
    if (tool.id === "resize-pdf") {
      fields = { page_size: pageSize };
    }
  
    if (tool.id === "crop-pdf") {
      fields = margins;
    }
  
    const response = await uploadFile(
      endpoint,
      files,
      fields,
      tool.id === "compare-pdf" ? "files" : "file"
    );
  
    if (tool.id === "compare-pdf") {
      const report = await response.json();
  
      setOutput({
        kind: "comparison",
        report,
      });
  
      return;
    }
  
    const blob = await response.blob();
  
    if (!blob.size) {
      throw new Error("The server returned an empty file.");
    }
  
    const filenames = {
      "repair-pdf": "PDFWALA_Repaired.pdf",
      "edit-metadata": "PDFWALA_Metadata_Updated.pdf",
      "pdf-to-png": "PDFWALA_PNG_Images.zip",
      "resize-pdf": "PDFWALA_Resized.pdf",
      "crop-pdf": "PDFWALA_Cropped.pdf",
    };
  
    setOutput({
      blob,
      filename: filenames[tool.id],
    });
  }
  async function processTool(event) {
    event.preventDefault();

    setError("");
    setOutput(null);

    if (!local && !backend) {
      setError("This operation has not been connected yet.");
      return;
    }

    if (tool.id === "compare-pdf" && files.length !== 2) {
      setError("Select exactly two PDF files to compare.");
      setStatus("error");
      return;
    }
    
    if (tool.id === "merge-pdf" && files.length < 2) {
      setError("Select at least two PDF files.");
      setStatus("error");
      return;
    }
    
    if (!multiple && files.length !== 1) {
      setError("Select one PDF file.");
      setStatus("error");
      return;
    }

    setStatus("processing");

    try {
      let result;

      // Security operations
      if (isSecurityTool) {
        await processSecurityTool();
        setStatus("success");
        return;
      }

      // Existing PDF operations
      if (
        [
          "repair-pdf",
          "edit-metadata",
          "compare-pdf",
          "pdf-to-png",
          "resize-pdf",
          "crop-pdf",
        ].includes(tool.id)
      ) {
        await processAdvancedTool();
        setStatus("success");
        return;
      }
      switch (tool.id) {
        case "merge-pdf":
          result = await mergePDF(files);
          break;

        case "split-pdf":
          result = await splitPDF(files[0]);
          break;

        case "extract-pdf":
          result = await extractPDFPages(
            files[0],
            getPageNumbers()
          );
          break;

        case "rotate-pdf":
          result = await rotatePDF(
            files[0],
            Number(angle),
            getPageNumbers()
          );
          break;

        case "page-numbering":
          result = await addPageNumbers(files[0], {
            position,
            start: Number(start),
            fontSize: Number(fontSize),
          });
          break;

        case "compress-pdf": {
          const response = await uploadFile(
            "/api/compress",
            [files[0]],
            {},
            "file"
          );

          result = {
            blob: await response.blob(),
            filename: "PDFWALA_Compressed.pdf",
            kind: "file",
          };

          break;
        }

        default:
          throw new Error("This operation is not available.");
      }

      setOutput({
        ...result,
        kind: "file",
      });

      setStatus("success");
    } catch (err) {
      setError(err.message || "Processing failed.");
      setStatus("error");
    }
  }

  // ------------------------------------------------
  // DOWNLOAD
  // ------------------------------------------------

  function downloadOutput() {
    if (!output?.blob) {
      output?.blob && (
        <button
          type="button"
          className="btn btn-primary download-button"
          onClick={() => saveResult(output)}
        >
          <Download size={18} />
          Download {output.filename}
        </button>
      )
    }

    try {
      saveResult({
        blob: output.blob,
        filename: output.filename,
      });
    } catch (err) {
      setError(err.message || "Download failed.");
    }
  }

  // ------------------------------------------------
  // RESET
  // ------------------------------------------------

  function resetTool() {
    setFiles([]);
    setPages("");
    setAngle("90");
    setPosition("bottom-center");
    setStart("1");
    setFontSize("10");
    setPassword("");
    setConfirmPassword("");
    setOutput(null);
    setError("");
    setStatus("idle");
  }

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <ToolLayout
      title={tool.name}
      description={tool.description}
    >
      <form onSubmit={processTool}>

        {/* FILE UPLOAD */}

        <FileUpload
          files={files}
          onFilesChange={(selectedFiles) => {
            setFiles(selectedFiles);
            setOutput(null);
            setError("");
          }}
          accept=".pdf,application/pdf"
          multiple={multiple}
          maxSizeMB={50}
          label={
            multiple
              ? "Select two or more PDF files"
              : "Select a PDF document"
          }
        />
        {tool.id === "edit-metadata" && (
          <div className="tool-setting">
            <h3>Edit PDF Metadata</h3>

            {Object.keys(metadata).map((field) => (
              <label key={field}>
                {field.charAt(0).toUpperCase() + field.slice(1)}
               <input
                value={metadata[field]}
                onChange={(event) =>
                  setMetadata((previous) => ({
                   ...previous,
                   [field]: event.target.value,
               }))
              }
              placeholder={`Enter ${field}`}
              />
            </label>
        ))}
      </div>
    )}

{tool.id === "pdf-to-png" && (
  <div className="tool-setting">
    <label htmlFor="png-dpi">PNG resolution (DPI)</label>
    <select
      id="png-dpi"
      value={dpi}
      onChange={(event) => setDpi(event.target.value)}
    >
      <option value="100">100 DPI</option>
      <option value="150">150 DPI</option>
      <option value="200">200 DPI</option>
      <option value="300">300 DPI</option>
      <option value="600">600 DPI</option>
    </select>
  </div>
)}

{tool.id === "resize-pdf" && (
  <div className="tool-setting">
    <label htmlFor="page-size">Target page size</label>
    <select
      id="page-size"
      value={pageSize}
      onChange={(event) => setPageSize(event.target.value)}
    >
      <option value="A4">A4</option>
      <option value="A3">A3</option>
      <option value="LETTER">Letter</option>
      <option value="LEGAL">Legal</option>
    </select>
  </div>
)}

{tool.id === "crop-pdf" && (
  <div className="tool-setting">
    <h3>Crop Margins (PDF points)</h3>

    {Object.keys(margins).map((side) => (
      <label key={side}>
        {side.charAt(0).toUpperCase() + side.slice(1)}
        <input
          type="number"
          min="0"
          value={margins[side]}
          onChange={(event) =>
            setMargins((previous) => ({
              ...previous,
              [side]: event.target.value,
            }))
          }
        />
      </label>
    ))}
  </div>
)}

{tool.id === "compare-pdf" && (
  <p className="tool-note">
    Select exactly two PDFs. The comparison checks extracted text,
    page counts and textual differences.
  </p>
)}
        

        {/* EXTRACT PDF SETTINGS */}

        {tool.id === "extract-pdf" && (
          <div className="tool-setting">
            <label htmlFor="pages">Pages to extract</label>
            <input
              id="pages"
              value={pages}
              onChange={(event) => setPages(event.target.value)}
              placeholder="Example: 1,3,5-7"
            />
            <small>
              Use comma-separated page numbers or ranges.
            </small>
          </div>
        )}

        {/* ROTATE PDF SETTINGS */}

        {tool.id === "rotate-pdf" && (
          <>
            <div className="tool-setting">
              <label htmlFor="angle">Rotation angle</label>
              <select
                id="angle"
                value={angle}
                onChange={(event) => setAngle(event.target.value)}
              >
                <option value="90">90 degrees clockwise</option>
                <option value="180">180 degrees</option>
                <option value="270">270 degrees clockwise</option>
              </select>
            </div>

            <div className="tool-setting">
              <label htmlFor="rotate-pages">
                Selected pages (optional)
              </label>
              <input
                id="rotate-pages"
                value={pages}
                onChange={(event) => setPages(event.target.value)}
                placeholder="Leave empty to rotate all pages"
              />
            </div>
          </>
        )}

        {/* PAGE NUMBERING SETTINGS */}

        {tool.id === "page-numbering" && (
          <>
            <div className="tool-setting">
              <label htmlFor="position">Number position</label>
              <select
                id="position"
                value={position}
                onChange={(event) => setPosition(event.target.value)}
              >
                <option value="bottom-center">Bottom center</option>
                <option value="bottom-left">Bottom left</option>
                <option value="bottom-right">Bottom right</option>
                <option value="top-center">Top center</option>
                <option value="top-left">Top left</option>
                <option value="top-right">Top right</option>
              </select>
            </div>

            <div className="tool-setting">
              <label htmlFor="start">Starting number</label>
              <input
                id="start"
                type="number"
                min="1"
                value={start}
                onChange={(event) => setStart(event.target.value)}
              />
            </div>

            <div className="tool-setting">
              <label htmlFor="font-size">Font size</label>
              <input
                id="font-size"
                type="number"
                min="6"
                max="36"
                value={fontSize}
                onChange={(event) => setFontSize(event.target.value)}
              />
            </div>
          </>
        )}

        {/* PROTECT PDF SETTINGS */}

        {tool.id === "protect-pdf" && (
          <>
            <div className="tool-setting">
              <label htmlFor="protect-password">
                Create PDF password
              </label>
              <input
                id="protect-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
              />
            </div>

            <div className="tool-setting">
              <label htmlFor="confirm-password">
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Re-enter your password"
              />
            </div>

            <p className="tool-note">
              <LockKeyhole size={17} />
              Keep your password safe. You will need it to open the protected PDF.
            </p>
          </>
        )}

        {/* UNLOCK PDF SETTINGS */}

        {tool.id === "unlock-pdf" && (
          <div className="tool-setting">
            <label htmlFor="unlock-password">
              Existing PDF password
            </label>
            <input
              id="unlock-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your PDF password"
            />
          </div>
        )}

        {/* SIGNATURE VALIDATION INFORMATION */}

        {tool.id === "validate-signature" && (
          <div className="tool-note">
            <ShieldCheck size={18} />
            Upload a digitally signed PDF to inspect its signatures.
            Certificate trust depends on the configured trusted certificates.
          </div>
        )}

        {/* BACKEND NOTICE */}

        {!local && !backend && (
          <div className="backend-notice">
            <AlertCircle size={18} />
            This tool needs its backend processing endpoint before it can run.
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="operation-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {status === "success" && output && (
          <div className="operation-success">
            <CheckCircle2 size={19} />
            {output.kind === "signature-report"
              ? "Signature inspection completed."
              : "Processing completed successfully."}
          </div>
        )}
        {output?.kind === "comparison" && (
  <div className="tool-setting">
    <h3>PDF Comparison Report</h3>

    <p>
      <strong>Result:</strong>{" "}
      {output.report.identical
        ? "The extracted text is identical."
        : "Differences were found."}
    </p>

    <p>
      Original pages: {output.report.original_pages}
    </p>

    <p>
      Modified pages: {output.report.modified_pages}
    </p>

    <p>
      Differences: {output.report.differences.length}
    </p>

    <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
      {output.report.differences.join("\n") || "No textual differences."}
    </pre>
  </div>
)}

        {/* PROCESS BUTTON */}

        {(local || backend) && (
          <button
            type="submit"
            className="btn btn-primary process-button"
            disabled={status === "processing"}
          >
            {status === "processing" ? (
              <>
                <LoaderCircle className="spin" size={18} />
                Processing...
              </>
            ) : tool.id === "protect-pdf" ? (
              "Protect PDF"
            ) : tool.id === "unlock-pdf" ? (
              "Unlock PDF"
            ) : tool.id === "validate-signature" ? (
              "Validate Signature"
            ) : (
              "Process PDF"
            )}
          </button>
        )}

        {/* FILE DOWNLOAD */}

        {output?.kind === "file" && (
          <button
            type="button"
            className="btn btn-primary download-button"
            onClick={downloadOutput}
          >
            <Download size={18} />
            Download {output.filename}
          </button>
        )}

        {/* DIGITAL SIGNATURE REPORT */}

        {output?.kind === "signature-report" && (
          <section className="tool-setting">
            <h3>Digital Signature Report</h3>

            <p>
              <strong>Signatures found:</strong>{" "}
              {output.report.signature_count ?? 0}
            </p>

            <p>
              <strong>Message:</strong>{" "}
              {output.report.message || "Inspection completed."}
            </p>

            {output.report.signature_count === 0 && (
              <p>
                No digital signatures were found in this PDF.
              </p>
            )}

            {(output.report.signatures || []).map((signature, index) => (
              <div
                className="tool-setting"
                key={`${signature.signature_number ?? index}-${index}`}
              >
                <h4>
                  Signature {signature.signature_number ?? index + 1}
                </h4>

                <p>
                  <strong>Field:</strong>{" "}
                  {signature.field_name || "Not specified"}
                </p>

                <p>
                  <strong>Integrity:</strong>{" "}
                  {signature.intact ? "Intact" : "Not verified"}
                </p>

                <p>
                  <strong>Cryptographic validity:</strong>{" "}
                  {signature.valid ? "Valid" : "Invalid or unknown"}
                </p>

                <p>
                  <strong>Certificate trusted:</strong>{" "}
                  {signature.trusted ? "Yes" : "No"}
                </p>

                <p>
                  <strong>Overall status:</strong>{" "}
                  {signature.overall_valid
                    ? "Valid"
                    : "Not fully validated"}
                </p>

                {signature.trust_problem && (
                  <p>
                    <strong>Trust issue:</strong>{" "}
                    {String(signature.trust_problem)}
                  </p>
                )}

                {signature.details && (
                  <p>
                    <strong>Details:</strong>{" "}
                    {String(signature.details)}
                  </p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* RESET */}

        <button
          type="button"
          className="btn btn-primary"
          onClick={resetTool}
          disabled={status === "processing"}
        >
          Reset
        </button>

      </form>
    </ToolLayout>
  );
}

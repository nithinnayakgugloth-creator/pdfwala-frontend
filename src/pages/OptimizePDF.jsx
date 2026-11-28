import { useEffect, useState } from "react";
import {
  FileText,
  Upload,
  Download,
  RefreshCw,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";

import {
  optimizePdfLosslessly,
  downloadOptimizedPdf,
} from "../services/optimizerService";

export default function OptimizePDF({ tool }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setResult(null);
    setError("");
  }, [file]);

  function selectFile(event) {
    const selected = event.target.files?.[0];
    event.target.value = "";

    if (!selected) return;

    if (selected.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }

    if (selected.size > 100 * 1024 * 1024) {
      setError("The PDF must be 100 MB or smaller.");
      return;
    }

    setFile(selected);
    setError("");
    setResult(null);
  }

  async function processPdf() {
    if (!file) {
      setError("Please upload a PDF first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const optimized = await optimizePdfLosslessly(file);
      setResult(optimized);
    } catch (err) {
      setError(err.message || "PDF optimization failed.");
    } finally {
      setLoading(false);
    }
  }

  function downloadResult() {
    try {
      downloadOptimizedPdf(result);
    } catch (err) {
      setError(err.message);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError("");
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <main className="optimizer-page">
      <header className="optimizer-heading">
        <div className="optimizer-icon">
          <ShieldCheck size={28} />
        </div>
        <div>
          <h1>{tool?.name || "Lossless PDF Optimizer"}</h1>
          <p>
            Re-save your PDF without rendering pages or intentionally reducing
            image quality.
          </p>
        </div>
      </header>

      <section className="optimizer-layout">
        <div className="optimizer-main">
          <label className="optimizer-upload">
            <Upload size={34} />
            <strong>{file ? file.name : "Select your PDF file"}</strong>
            <span>PDF only · Maximum 100 MB</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={selectFile}
            />
          </label>

          {file && (
            <div className="optimizer-file">
              <FileText size={21} />
              <div>
                <strong>{file.name}</strong>
                <small>{formatSize(file.size)}</small>
              </div>
            </div>
          )}

          {result && (
            <div className="optimizer-result">
              <CheckCircle size={23} />
              <div>
                <strong>PDF processing complete</strong>
                <p>{result.pageCount} page(s) processed.</p>
              </div>
            </div>
          )}

          {error && <div className="optimizer-error">{error}</div>}
        </div>

        <aside className="optimizer-settings">
          <h2>Optimization</h2>
          <div className="optimizer-info">
            <ShieldCheck size={20} />
            <p>
              The PDF is re-saved using object streams. Page content is not
              rasterized and embedded images are not deliberately downsampled.
            </p>
          </div>

          <button
            className="optimizer-primary"
            onClick={processPdf}
            disabled={!file || loading}
          >
            {loading ? (
              <>
                <RefreshCw className="optimizer-spin" size={18} />
                Processing...
              </>
            ) : (
              "Optimize PDF"
            )}
          </button>

          {result && (
            <>
              <div className="optimizer-comparison">
                <div>
                  <span>Original size</span>
                  <strong>{formatSize(result.originalSize)}</strong>
                </div>
                <div>
                  <span>Output size</span>
                  <strong>{formatSize(result.optimizedSize)}</strong>
                </div>
                <div>
                  <span>Size change</span>
                  <strong>
                    {result.savedBytes > 0
                      ? `${formatSize(result.savedBytes)} smaller`
                      : result.savedBytes < 0
                        ? `${formatSize(Math.abs(result.savedBytes))} larger`
                        : "No size change"}
                  </strong>
                </div>
              </div>

              <p className="optimizer-note">
                {result.savedBytes > 0
                  ? "The output file is smaller."
                  : "This PDF did not become smaller. The output is still available, but the re-save did not reduce its size."}
              </p>

              <button className="optimizer-download" onClick={downloadResult}>
                <Download size={18} />
                Download optimized PDF
              </button>
            </>
          )}

          <button className="optimizer-reset" onClick={reset}>
            Reset
          </button>

          <p className="optimizer-privacy">
            Processing takes place in your browser. This tool does not upload
            your PDF to the PDFWALA server.
          </p>
        </aside>
      </section>
    </main>
  );
}
import { useEffect, useRef, useState } from "react";
import {
  FileText,
  Upload,
  Download,
  PenLine,
  Type,
  Eraser,
  CheckCircle,
} from "lucide-react";
import {
  addVisibleSignature,
  downloadSignedPdf,
} from "../services/signatureService";

export default function ESignPDF({ tool }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [file, setFile] = useState(null);
  const [signature, setSignature] = useState("");
  const [typedText, setTypedText] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [x, setX] = useState(10);
  const [y, setY] = useState(75);
  const [width, setWidth] = useState(180);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [signedBlob, setSignedBlob] = useState(null);

  useEffect(() => {
    if (!file) return undefined;

    let active = true;
    import("pdf-lib").then(async ({ PDFDocument }) => {
      try {
        const pdf = await PDFDocument.load(await file.arrayBuffer());
        if (active) {
          setPageCount(pdf.getPageCount());
          setPageNumber(1);
        }
      } catch {
        if (active) setError("Could not read this PDF. It may be encrypted or damaged.");
      }
    });

    return () => {
      active = false;
    };
  }, [file]);

  function clearSignature() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    setSignature("");
    setSuccess("");
    setError("");
    setSignedBlob(null);
  }

  function getCanvasPoint(event) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function startDrawing(event) {
    const canvas = canvasRef.current;
    if (!canvas) return;

    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    drawingRef.current = true;

    const context = canvas.getContext("2d");
    const point = getCanvasPoint(event);

    context.beginPath();
    context.moveTo(point.x, point.y);
  }

  function draw(event) {
    if (!drawingRef.current) return;

    event.preventDefault();
    const context = canvasRef.current.getContext("2d");
    const point = getCanvasPoint(event);

    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#172033";
    context.lineTo(point.x, point.y);
    context.stroke();
  }

  function stopDrawing(event) {
    if (!drawingRef.current) return;

    drawingRef.current = false;
    if (canvasRef.current) {
      setSignature(canvasRef.current.toDataURL("image/png"));
      setSignedBlob(null);
    }
  }

  function useTypedSignature() {
    const text = typedText.trim();

    if (!text) {
      setError("Enter your name or signature text first.");
      return;
    }

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#172033";
    context.font = "italic 52px cursive";
    context.textBaseline = "middle";
    context.fillText(text.slice(0, 30), 15, canvas.height / 2, canvas.width - 30);

    setSignature(canvas.toDataURL("image/png"));
    setSignedBlob(null);
    setError("");
    setSuccess("Typed signature is ready.");
  }

  function selectPdf(event) {
    const selected = event.target.files?.[0];
    event.target.value = "";

    if (!selected) return;

    if (selected.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }

    if (selected.size > 50 * 1024 * 1024) {
      setError("The PDF must be 50 MB or smaller.");
      return;
    }

    setFile(selected);
    setSignedBlob(null);
    setSignature("");
    setError("");
    setSuccess("");
    clearSignature();
  }

  async function signPdf() {
    if (!file) {
      setError("Upload a PDF first.");
      return;
    }

    const currentSignature = signature || canvasRef.current?.toDataURL("image/png");

    if (!currentSignature || !signature) {
      setError("Draw a signature or create a typed signature first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const blob = await addVisibleSignature(file, currentSignature, {
        pageNumber,
        x,
        y,
        width,
      });

      setSignedBlob(blob);
      setSuccess("Signature added to the PDF successfully.");
    } catch (err) {
      setError(err.message || "Could not sign the PDF.");
    } finally {
      setLoading(false);
    }
  }

  function downloadResult() {
    try {
      downloadSignedPdf(signedBlob, file.name);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="esign-page">
      <header className="esign-heading">
        <div className="esign-icon"><PenLine size={28} /></div>
        <div>
          <h1>{tool?.name || "E-Sign PDF"}</h1>
          <p>Add a visible signature to a PDF document.</p>
        </div>
      </header>

      <section className="esign-layout">
        <div className="esign-main">
          <label className="esign-upload">
            <Upload size={32} />
            <strong>{file ? file.name : "Upload PDF document"}</strong>
            <span>PDF only · Maximum 50 MB</span>
            <input type="file" accept="application/pdf,.pdf" onChange={selectPdf} />
          </label>

          <div className="esign-signature-card">
            <h2>Your signature</h2>
            <canvas
              ref={canvasRef}
              width={700}
              height={220}
              className="esign-canvas"
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              onLostPointerCapture={stopDrawing}
            />
            <div className="esign-actions">
              <button type="button" onClick={clearSignature}>
                <Eraser size={16} /> Clear
              </button>
            </div>

            <div className="esign-typed">
              <label htmlFor="typed-signature">Or type your name</label>
              <div>
                <input
                  id="typed-signature"
                  value={typedText}
                  maxLength={30}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder="Enter your name"
                />
                <button type="button" onClick={useTypedSignature}>
                  <Type size={16} /> Use text
                </button>
              </div>
            </div>
          </div>

          {signedBlob && (
            <div className="esign-success">
              <CheckCircle size={20} />
              <span>Signed PDF is ready. Download it from the settings panel.</span>
            </div>
          )}
        </div>

        <aside className="esign-settings">
          <h2>Signature placement</h2>

          <label>
            PDF page
            <input
              type="number"
              min="1"
              max={pageCount}
              value={pageNumber}
              onChange={(e) => setPageNumber(Number(e.target.value))}
              disabled={!file}
            />
            <small>{file ? `${pageCount} page(s) in this PDF` : "Upload a PDF first"}</small>
          </label>

          <label>
            Horizontal position: {x}%
            <input
              type="range"
              min="0"
              max="90"
              value={x}
              onChange={(e) => setX(Number(e.target.value))}
            />
          </label>

          <label>
            Vertical position: {y}%
            <input
              type="range"
              min="0"
              max="90"
              value={y}
              onChange={(e) => setY(Number(e.target.value))}
            />
          </label>

          <label>
            Signature width: {width} pt
            <input
              type="range"
              min="60"
              max="300"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
            />
          </label>

          <button
            className="esign-primary"
            onClick={signPdf}
            disabled={!file || !signature || loading}
          >
            {loading ? "Applying signature..." : "Apply signature"}
          </button>

          {signedBlob && (
            <button className="esign-download" onClick={downloadResult}>
              <Download size={18} /> Download signed PDF
            </button>
          )}

          {error && <p className="esign-error">{error}</p>}
          {success && <p className="esign-message">{success}</p>}

          <p className="esign-disclaimer">
            This inserts a visible image of your signature. It does not create
            a cryptographic digital signature or certificate-based identity
            verification.
          </p>
        </aside>
      </section>
    </main>
  );
}
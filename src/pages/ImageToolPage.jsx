import { useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Upload,
  Download,
  RefreshCw,
  Crop,
  FileImage,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  compressImage,
  convertImage,
  cropImage,
  makePassportPhoto,
  downloadImageResult,
} from "../services/imageService";

const IMAGE_TOOL_IDS = [
  "image-compressor",
  "image-cropper",
  "image-converter",
  "passport-photo",
];

const DEFAULT_OPTIONS = {
  quality: 75,
  maxWidth: 2000,
  format: "jpeg",
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  widthMm: 35,
  heightMm: 45,
  dpi: 300,
  background: "#ffffff",
};

export function isImageTool(toolId) {
  return IMAGE_TOOL_IDS.includes(toolId);
}

export default function ImageToolPage({ tool }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [result, setResult] = useState(null);
  const [resultUrl, setResultUrl] = useState("");
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const toolId = tool?.id;

  const title = useMemo(() => {
    const titles = {
      "image-compressor": "Image Compressor",
      "image-cropper": "Image Cropper",
      "image-converter": "JPG, JPEG and PNG Converter",
      "passport-photo": "Passport Photo Maker",
    };
    return titles[toolId] || tool?.name || "Image Tool";
  }, [toolId, tool]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!result?.blob) {
      setResultUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(result.blob);
    setResultUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [result]);

  function updateOption(name, value) {
    setOptions((current) => ({ ...current, [name]: value }));
    setResult(null);
    setError("");
    setSuccess("");
  }

  function handleFileChange(event) {
    const selected = event.target.files?.[0];
    event.target.value = "";

    if (!selected) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Please select a JPG, JPEG, PNG or WebP image.");
      return;
    }

    setFile(selected);
    setResult(null);
    setError("");
    setSuccess("");
  }

  async function handleProcess() {
    if (!file) {
      setError("Please upload an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      let processed;

      if (toolId === "image-compressor") {
        processed = await compressImage(file, options);
      } else if (toolId === "image-cropper") {
        processed = await cropImage(file, options);
      } else if (toolId === "image-converter") {
        processed = await convertImage(file, options);
      } else if (toolId === "passport-photo") {
        processed = await makePassportPhoto(file, options);
      } else {
        throw new Error("This image tool is not supported.");
      }

      setResult(processed);
      setSuccess("Image processed successfully.");
    } catch (err) {
      setError(err.message || "Image processing failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    try {
      downloadImageResult(result);
    } catch (err) {
      setError(err.message);
    }
  }

  function resetTool() {
    setFile(null);
    setResult(null);
    setOptions(DEFAULT_OPTIONS);
    setError("");
    setSuccess("");
  }

  function renderSettings() {
    if (toolId === "image-compressor") {
      return (
        <>
          <div className="image-setting">
            <label>Image quality: {options.quality}%</label>
            <input
              type="range"
              min="10"
              max="100"
              value={options.quality}
              onChange={(e) => updateOption("quality", Number(e.target.value))}
            />
            <small>Lower quality usually creates a smaller file.</small>
          </div>

          <div className="image-setting">
            <label>Maximum image width</label>
            <select
              value={options.maxWidth}
              onChange={(e) => updateOption("maxWidth", Number(e.target.value))}
            >
              <option value="800">800 pixels</option>
              <option value="1200">1200 pixels</option>
              <option value="1600">1600 pixels</option>
              <option value="2000">2000 pixels</option>
              <option value="3000">3000 pixels</option>
              <option value="10000">Keep original dimensions</option>
            </select>
          </div>

          <div className="image-setting">
            <label>Output format</label>
            <select
              value={options.format}
              onChange={(e) => updateOption("format", e.target.value)}
            >
              <option value="jpeg">JPG / JPEG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
            </select>
          </div>
        </>
      );
    }

    if (toolId === "image-converter") {
      return (
        <>
          <div className="image-setting">
            <label>Convert to</label>
            <select
              value={options.format}
              onChange={(e) => updateOption("format", e.target.value)}
            >
              <option value="jpeg">JPG / JPEG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
            </select>
          </div>

          <div className="image-setting">
            <label>Image quality: {options.quality}%</label>
            <input
              type="range"
              min="10"
              max="100"
              value={options.quality}
              onChange={(e) => updateOption("quality", Number(e.target.value))}
            />
            <small>Quality applies to JPG and WebP output. PNG is lossless.</small>
          </div>
        </>
      );
    }

    if (toolId === "image-cropper") {
      return (
        <>
          <p className="image-settings-help">
            Enter the crop area as percentages of the original image.
          </p>
          <div className="image-settings-grid">
            {[
              ["x", "Left (X)", 0, 99],
              ["y", "Top (Y)", 0, 99],
              ["width", "Width", 1, 100],
              ["height", "Height", 1, 100],
            ].map(([name, label, min, max]) => (
              <div className="image-setting" key={name}>
                <label>{label} (%)</label>
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={options[name]}
                  onChange={(e) =>
                    updateOption(name, Number(e.target.value))
                  }
                />
              </div>
            ))}
          </div>

          <div className="image-setting">
            <label>Output format</label>
            <select
              value={options.format}
              onChange={(e) => updateOption("format", e.target.value)}
            >
              <option value="png">PNG</option>
              <option value="jpeg">JPG / JPEG</option>
              <option value="webp">WebP</option>
            </select>
          </div>
        </>
      );
    }

    if (toolId === "passport-photo") {
      return (
        <>
          <div className="image-settings-grid">
            <div className="image-setting">
              <label>Width (mm)</label>
              <input
                type="number"
                min="10"
                max="100"
                value={options.widthMm}
                onChange={(e) =>
                  updateOption("widthMm", Number(e.target.value))
                }
              />
            </div>
            <div className="image-setting">
              <label>Height (mm)</label>
              <input
                type="number"
                min="10"
                max="100"
                value={options.heightMm}
                onChange={(e) =>
                  updateOption("heightMm", Number(e.target.value))
                }
              />
            </div>
            <div className="image-setting">
              <label>Resolution (DPI)</label>
              <select
                value={options.dpi}
                onChange={(e) => updateOption("dpi", Number(e.target.value))}
              >
                <option value="150">150 DPI</option>
                <option value="300">300 DPI</option>
                <option value="600">600 DPI</option>
              </select>
            </div>
            <div className="image-setting">
              <label>Background</label>
              <input
                type="color"
                value={options.background}
                onChange={(e) => updateOption("background", e.target.value)}
              />
            </div>
          </div>
          <small className="image-settings-help">
            Default size is 35 × 45 mm. Check the photo requirements of the
            authority requesting your photograph before submitting it.
          </small>
        </>
      );
    }

    return null;
  }

  if (!tool) {
    return <div className="image-tool-page">Tool not found.</div>;
  }

  return (
    <main className="image-tool-page">
      <section className="image-tool-heading">
        <div className="image-tool-icon">
          {toolId === "image-cropper" ? (
            <Crop size={27} />
          ) : (
            <ImageIcon size={27} />
          )}
        </div>
        <div>
          <h1>{title}</h1>
          <p>{tool.description || "Process your image securely in your browser."}</p>
        </div>
      </section>

      <section className="image-tool-workspace">
        <div className="image-tool-main">
          <label className="image-upload-area">
            <Upload size={34} />
            <strong>{file ? "Choose another image" : "Upload your image"}</strong>
            <span>JPG, JPEG, PNG or WebP · Maximum 50 MB</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
            />
          </label>

          {file && (
            <div className="image-preview-card">
              <div className="image-preview-title">
                <FileImage size={18} />
                <span>{file.name}</span>
                <small>{(file.size / 1024).toFixed(1)} KB</small>
              </div>
              <img src={previewUrl} alt="Original upload preview" />
            </div>
          )}

          {result && (
            <div className="image-preview-card">
              <div className="image-preview-title">
                <CheckCircle size={18} />
                <span>Processed image</span>
                <small>
                  {result.width} × {result.height} px
                </small>
              </div>
              <img src={resultUrl} alt="Processed result preview" />
              <div className="image-result-details">
                <span>{result.fileName}</span>
                <span>{(result.blob.size / 1024).toFixed(1)} KB</span>
              </div>
              {toolId === "image-compressor" && (
                <p className="image-size-result">
                  {file.size > result.blob.size
                    ? `${(
                        ((file.size - result.blob.size) / file.size) *
                        100
                      ).toFixed(1)}% smaller than the original`
                    : "The output is not smaller than the original. Try reducing quality or dimensions."}
                </p>
              )}
            </div>
          )}
        </div>

        <aside className="image-tool-settings">
          <h2>Settings</h2>
          {renderSettings()}

          <button
            className="image-primary-button"
            onClick={handleProcess}
            disabled={!file || loading}
          >
            {loading ? (
              <>
                <RefreshCw className="image-spin" size={18} />
                Processing...
              </>
            ) : (
              <>
                <ImageIcon size={18} />
                Process Image
              </>
            )}
          </button>

          {result && (
            <button className="image-download-button" onClick={handleDownload}>
              <Download size={18} />
              Download Image
            </button>
          )}

          <button className="image-reset-button" onClick={resetTool}>
            Reset
          </button>

          {error && (
            <div className="image-message image-error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          {success && (
            <div className="image-message image-success">
              <CheckCircle size={17} />
              {success}
            </div>
          )}

          <p className="image-privacy-note">
            <CheckCircle size={15} />
            Processing happens locally in your browser. Your image is not
            uploaded to the PDFWALA server by this tool.
          </p>
        </aside>
      </section>
    </main>
  );
}
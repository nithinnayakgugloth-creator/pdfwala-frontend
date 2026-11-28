
import { useRef, useState } from "react";
import { UploadCloud, File, X, AlertCircle } from "lucide-react";

export default function FileUpload({
  files = [],
  onFilesChange,
  accept = ".pdf",
  multiple = false,
  maxSizeMB = 50,
  label = "Choose files or drag them here"
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function addFiles(selected) {
    setError("");

    const incoming = Array.from(selected || []);

    if (!incoming.length) return;

    const valid = [];
    const errors = [];

    for (const file of incoming) {
      if (file.size > maxSizeMB * 1024 * 1024) {
        errors.push(`${file.name} exceeds ${maxSizeMB} MB.`);
        continue;
      }

      valid.push(file);
    }

    if (errors.length) setError(errors.join(" "));

    const combined = multiple ? [...files, ...valid] : valid.slice(0, 1);
    onFilesChange?.(combined);
  }

  function removeFile(index) {
    onFilesChange?.(files.filter((_, i) => i !== index));
  }

  return (
    <div className="upload-component">
      <div
        className={`upload-dropzone ${dragging ? "dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          hidden
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        <div className="upload-icon">
          <UploadCloud size={34} />
        </div>

        <h3>{label}</h3>
        <p>Supported files: {accept}</p>
        <p>Maximum size: {maxSizeMB} MB per file</p>

        <span className="btn btn-primary">
          Browse files
        </span>
      </div>

      {error && (
        <div className="upload-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="selected-files">
          <h4>Selected files ({files.length})</h4>

          {files.map((file, index) => (
            <div className="selected-file" key={`${file.name}-${index}`}>
              <File size={20} />
              <div className="selected-file-info">
                <strong>{file.name}</strong>
                <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>

              <button
                type="button"
                className="remove-file"
                aria-label={`Remove ${file.name}`}
                onClick={() => removeFile(index)}
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

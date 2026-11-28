
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  RefreshCw,
  FolderOpen
} from "lucide-react";

import {
  getFiles,
  uploadStoredFile,
  downloadStoredFile,
  deleteStoredFile
} from "../services/fileManagerService";

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function FileManager() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadFiles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getFiles();
      setFiles(data.files || []);
    } catch (err) {
      setError(err.message || "Unable to load files.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["pdf", "png", "jpg", "jpeg"].includes(extension)) {
      setError("Only PDF, PNG, JPG and JPEG files are allowed.");
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setError("File size must be 50 MB or less.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      await uploadStoredFile(selectedFile);

      setSelectedFile(null);
      event.target.reset();

      setMessage("File uploaded successfully.");
      await loadFiles();
    } catch (err) {
      setError(err.message || "File upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(file) {
    try {
      setBusyId(file.id);
      setError("");
      await downloadStoredFile(file.id, file.original_name);
    } catch (err) {
      setError(err.message || "Download failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(file) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${file.original_name}"?`
    );

    if (!confirmed) return;

    try {
      setBusyId(file.id);
      setError("");
      setMessage("");

      await deleteStoredFile(file.id);
      setMessage("File deleted successfully.");
      await loadFiles();
    } catch (err) {
      setError(err.message || "File deletion failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="page-section file-manager-page">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">DOCUMENT STORAGE</span>
          <h1>File Manager</h1>
          <p>Upload and manage your stored PDF and image files.</p>
        </div>

        <button
          className="admin-refresh"
          onClick={loadFiles}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <form className="file-upload-panel" onSubmit={handleUpload}>
        <div className="file-upload-icon">
          <Upload size={27} />
        </div>

        <h2>Upload a file</h2>
        <p>Supported formats: PDF, PNG, JPG and JPEG. Maximum 50 MB.</p>

        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={(event) => {
            setSelectedFile(event.target.files?.[0] || null);
            setError("");
            setMessage("");
          }}
        />

        {selectedFile && (
          <div className="file-selected">
            <FileText size={18} />
            <span>{selectedFile.name}</span>
            <small>{formatBytes(selectedFile.size)}</small>
          </div>
        )}

        <button
          type="submit"
          className="admin-primary-link"
          disabled={uploading || !selectedFile}
        >
          <Upload size={17} />
          {uploading ? "Uploading..." : "Upload file"}
        </button>
      </form>

      {error && <div className="admin-error">{error}</div>}
      {message && <div className="admin-success">{message}</div>}

      <div className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Stored files ({files.length})</h2>
            <p>Files registered in the PDFWALA database.</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">Loading files...</div>
        ) : files.length === 0 ? (
          <div className="admin-empty">
            <FolderOpen size={38} />
            <h3>No files found</h3>
            <p>Upload your first document using the form above.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>File name</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr key={file.id}>
                    <td>
                      <div className="admin-file-name">
                        <FileText size={19} />
                        <span>{file.original_name}</span>
                      </div>
                    </td>
                    <td>{file.file_type?.toUpperCase()}</td>
                    <td>{formatBytes(file.file_size)}</td>
                    <td>
                      {new Date(file.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="file-action-buttons">
                        <button
                          className="admin-icon-button"
                          title="Download"
                          disabled={busyId === file.id}
                          onClick={() => handleDownload(file)}
                        >
                          <Download size={17} />
                        </button>

                        <button
                          className="admin-icon-button delete"
                          title="Delete"
                          disabled={busyId === file.id}
                          onClick={() => handleDelete(file)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

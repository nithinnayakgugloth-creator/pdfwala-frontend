
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  HardDrive,
  Upload,
  RefreshCw,
  FolderOpen,
  Download,
  ArrowRight
} from "lucide-react";

import {
  getAdminStats,
  downloadStoredFile
} from "../services/fileManagerService";

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  async function handleDownload(file) {
    try {
      setDownloadingId(file.id);
      await downloadStoredFile(file.id, file.original_name);
    } catch (err) {
      setError(err.message || "Download failed.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section className="page-section admin-page">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">PDFWALA MANAGEMENT</span>
          <h1>Admin Dashboard</h1>
          <p>Monitor uploaded files and storage usage.</p>
        </div>

        <button
          className="admin-refresh"
          onClick={loadStats}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "admin-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading && !stats ? (
        <div className="admin-loading">Loading dashboard...</div>
      ) : (
        <>
          <div className="admin-stats-grid">
            <article className="admin-stat-card">
              <div className="admin-stat-icon">
                <FileText size={23} />
              </div>
              <span>Total uploaded files</span>
              <strong>{stats?.total_files ?? 0}</strong>
              <small>Files recorded in PostgreSQL</small>
            </article>

            <article className="admin-stat-card">
              <div className="admin-stat-icon purple">
                <HardDrive size={23} />
              </div>
              <span>Total storage used</span>
              <strong>{formatBytes(stats?.total_storage_bytes ?? 0)}</strong>
              <small>
                {stats?.total_storage_mb ?? 0} MB recorded
              </small>
            </article>

            <article className="admin-stat-card">
              <div className="admin-stat-icon green">
                <Upload size={23} />
              </div>
              <span>Recent uploads</span>
              <strong>{stats?.recent_files?.length ?? 0}</strong>
              <small>Latest 10 uploaded files</small>
            </article>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent uploads</h2>
                <p>Latest files stored in PDFWALA.</p>
              </div>

              <Link to="/files" className="admin-view-link">
                Manage files <ArrowRight size={16} />
              </Link>
            </div>

            {stats?.recent_files?.length ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>File name</th>
                      <th>Type</th>
                      <th>Size</th>
                      <th>Uploaded</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_files.map((file) => (
                      <tr key={file.id}>
                        <td>
                          <div className="admin-file-name">
                            <FileText size={19} />
                            <span>{file.original_name}</span>
                          </div>
                        </td>
                        <td>{file.file_type?.toUpperCase()}</td>
                        <td>{formatBytes(file.file_size)}</td>
                        <td>{formatDate(file.created_at)}</td>
                        <td>
                          <button
                            className="admin-icon-button"
                            title="Download file"
                            disabled={downloadingId === file.id}
                            onClick={() => handleDownload(file)}
                          >
                            <Download size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-empty">
                <FolderOpen size={38} />
                <h3>No uploaded files yet</h3>
                <p>Upload a PDF to see it listed here.</p>
                <Link to="/files" className="admin-primary-link">
                  Open File Manager
                </Link>
              </div>
            )}
          </div>

          <div className="admin-quick-link">
            <div>
              <h3>File Management</h3>
              <p>Upload, download, view and delete stored documents.</p>
            </div>
            <Link to="/files" className="admin-primary-link">
              Open File Manager <ArrowRight size={16} />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

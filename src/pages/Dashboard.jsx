import { Link } from "react-router-dom";
import { FileText, Clock, Upload, ArrowRight } from "lucide-react";

export default function Dashboard() {
  return (
    <section className="page-section dashboard-section">
      <div className="page-heading">
        <span className="eyebrow">YOUR WORKSPACE</span>
        <h1>Dashboard</h1>
        <p>Welcome to your PDFWALA workspace.</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <FileText size={25} />
          <span>PDF documents</span>
          <strong>0</strong>
        </div>
        <div className="stat-card">
          <Clock size={25} />
          <span>Recent activity</span>
          <strong>0</strong>
        </div>
        <div className="stat-card">
          <Upload size={25} />
          <span>Files processed</span>
          <strong>0</strong>
        </div>
      </div>

      <div className="dashboard-empty">
        <div className="empty-icon"><FileText size={38} /></div>
        <h2>Your workspace is ready</h2>
        <p>Choose a PDF tool to get started. Your activity will appear here once connected to the backend.</p>
        <Link to="/tools" className="btn btn-primary">
          Explore PDF tools <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
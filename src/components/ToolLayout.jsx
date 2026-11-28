
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function ToolLayout({
  title,
  description,
  children
}) {
  return (
    <section className="tool-workspace">
      <div className="tool-workspace-container">
        <Link to="/tools" className="back-to-tools">
          <ArrowLeft size={17} />
          Back to all tools
        </Link>

        <div className="tool-workspace-heading">
          <span className="eyebrow">PDFWALA WORKSPACE</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <div className="tool-workspace-card">
          {children}
        </div>

        <div className="workspace-security">
          <ShieldCheck size={17} />
          <span>
            Files are processed locally in your browser when supported.
            Server-based operations use the configured backend.
          </span>
        </div>
      </div>
    </section>
  );
}

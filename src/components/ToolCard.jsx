
import { Link } from "react-router-dom";
import { ArrowUpRight, FileText } from "lucide-react";

export default function ToolCard({ tool }) {
  // Fallback prevents React from crashing if an icon is missing.
  const Icon = tool.icon || FileText;

  return (
    <Link to={`/tool/${tool.id}`} className="tool-card">
      <div
        className="tool-icon"
        style={{ background: tool.color || "#3976c8" }}
      >
        <Icon size={27} color="#ffffff" />
      </div>

      <div className="tool-card-content">
        <h3>{tool.name}</h3>
        <p>{tool.description}</p>
      </div>

      <ArrowUpRight className="tool-arrow" size={19} />
    </Link>
  );
}

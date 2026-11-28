
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Search,
  CloudUpload
} from "lucide-react";

import ToolCard from "../components/ToolCard";
import { tools } from "../utils/tools";

export default function Home() {
  const [search, setSearch] = useState("");

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const query = search.trim().toLowerCase();

      return (
        !query ||
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query)
      );
    });
  }, [search]);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-tag">
            <Zap size={15} /> SIMPLE. FAST. SMART.
          </div>

          <h1>
            Everything you need
            <br />
            to work with <span>PDFs.</span>
          </h1>

          <p className="hero-description">
            Merge, split, compress, convert and sign documents.
            Manage your PDFs and images using PDFWALA.
          </p>

          <div className="hero-actions">
            <Link to="/tools" className="btn btn-primary btn-large">
              Explore all tools <ArrowRight size={19} />
            </Link>

            <Link to="/register" className="btn btn-outline btn-large">
              Get started free
            </Link>
          </div>

          <div className="hero-features">
            <span><ShieldCheck size={17} /> Secure workflow</span>
            <span><Zap size={17} /> Easy to use</span>
            <span><CloudUpload size={17} /> Simple uploads</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-document">
            <div className="document-top">
              <span>PDFWALA</span>
            </div>

            <div className="document-lines">
              <i /><i /><i /><i /><i />
            </div>

            <div className="document-bottom">
              <span>PDF</span>
              <span>DOCUMENT</span>
            </div>
          </div>

          <div className="floating-card floating-card-one">
            <span>Merge PDF</span>
            <strong>PDF Tools</strong>
          </div>

          <div className="floating-card floating-card-two">
            <span>Image Tools</span>
            <strong>PDFWALA</strong>
          </div>

          <div className="hero-circle" />
        </div>
      </section>

      <section className="tools-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR COMPLETE TOOLKIT</span>
            <h2>All your tools in one place</h2>
            <p>Choose from our PDF and image processing tools.</p>
          </div>

          <Link to="/tools" className="view-all">
            View all tools <ArrowRight size={17} />
          </Link>
        </div>

        <div className="tool-search">
          <Search size={20} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search PDF and image tools..."
            aria-label="Search PDFWALA tools"
          />
        </div>

        <p className="tools-result-count">
          {filteredTools.length} tools available
        </p>

        <div className="tools-grid">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>

        {filteredTools.length === 0 && (
          <p className="empty-state">
            No tools found. Try another search.
          </p>
        )}

        <div className="all-tools-action">
          <Link to="/tools" className="btn btn-primary">
            Explore all 19 tools <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="feature-section">
        <div className="feature-box">
          <div className="feature-icon">
            <ShieldCheck size={30} />
          </div>
          <h3>Secure document workflow</h3>
          <p>Manage your documents through a convenient platform.</p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <Zap size={30} />
          </div>
          <h3>Easy to use</h3>
          <p>Simple interfaces for everyday PDF and image tasks.</p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <CloudUpload size={30} />
          </div>
          <h3>Convenient uploads</h3>
          <p>Select documents from your device for processing.</p>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to manage your PDFs?</h2>
        <p>Explore the complete PDFWALA toolkit.</p>

        <Link to="/tools" className="btn btn-white">
          Explore PDF tools <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}

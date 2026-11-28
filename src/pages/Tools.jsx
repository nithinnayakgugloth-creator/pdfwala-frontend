
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import ToolCard from "../components/ToolCard";
import { tools, categories } from "../utils/tools";

export default function Tools() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Tools");

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesCategory =
        category === "All Tools" || tool.category === category;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  return (
    <section className="page-section tools-page">
      <div className="page-heading">
        <span className="eyebrow">PDFWALA TOOLKIT</span>
        <h1>All PDF Tools</h1>
        <p>
          Everything you need to manage PDFs and images in one place.
        </p>
      </div>

      <div className="tool-search">
        <Search size={20} />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search 19 PDF and image tools..."
          aria-label="Search tools"
        />
      </div>

      <div className="tool-categories">
        <SlidersHorizontal size={17} />
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={
              category === item
                ? "category-button active"
                : "category-button"
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="tools-result-count">
        Showing <strong>{filteredTools.length}</strong> of {tools.length} tools
      </div>

      {filteredTools.length > 0 ? (
        <div className="tools-grid">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          No matching tools found. Try another search.
        </div>
      )}
    </section>
  );
}

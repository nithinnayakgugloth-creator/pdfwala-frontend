
import { Link, NavLink } from "react-router-dom";
import { FileText, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo-icon">
            <FileText size={25} />
          </span>
          PDF<span>WALA</span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <NavLink to="/" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/tools" onClick={closeMenu}>All Tools</NavLink>
          <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
          <NavLink to="/files" onClick={closeMenu}>File Manager</NavLink>
          <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>

          <div className="nav-auth">
            <Link to="/login" className="login-link" onClick={closeMenu}>
              Log in
            </Link>
            <Link
              to="/register"
              className="btn btn-primary"
              onClick={closeMenu}
            >
              Sign up free
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

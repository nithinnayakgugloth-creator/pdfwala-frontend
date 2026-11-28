import { Link } from "react-router-dom";
import { FileText, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="logo">
            <FileText size={25} />
            PDF<span>WALA</span>
          </Link>
          <p>Your all-in-one platform for PDF management.</p>
        </div>

        <div className="footer-column">
          <h4>PDF Tools</h4>
          <Link to="/tools">All PDF Tools</Link>
          <Link to="/tools">Merge PDF</Link>
          <Link to="/tools">Compress PDF</Link>
          <Link to="/tools">Convert PDF</Link>
        </div>

        <div className="footer-column">
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>

        <div className="footer-column">
          <h4>Contact</h4>
          <p><Mail size={15} /> Support</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} PDFWALA. All rights reserved.
      </div>
    </footer>
  );
}
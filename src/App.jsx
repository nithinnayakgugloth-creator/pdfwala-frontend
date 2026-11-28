
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Tools from "./pages/Tools";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ToolRouter from "./pages/ToolRouter";
import AdminDashboard from "./pages/AdminDashboard"; 
import FileManager from "./pages/FileManager";

import "./App.css";

function NotFound() {
  return (
    <div className="page-section page-heading">
      <h1>Page not found</h1>
      <p>The requested PDFWALA page does not exist.</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/tool/:toolId" element={<ToolRouter />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/files" element={<FileManager />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

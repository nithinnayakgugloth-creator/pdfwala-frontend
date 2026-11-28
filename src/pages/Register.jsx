import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, User, Mail, Lock } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    alert("Registration interface is ready. Connect the authentication API to create your account.");
  }

  return (
    <section className="auth-section">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-logo"><FileText size={30} /></div>
        <h1>Create your account</h1>
        <p>Join PDFWALA and manage your documents.</p>

        <label>Full name</label>
        <div className="input-wrap">
          <User size={18} />
          <input required value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" />
        </div>

        <label>Email address</label>
        <div className="input-wrap">
          <Mail size={18} />
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />
        </div>

        <label>Password</label>
        <div className="input-wrap">
          <Lock size={18} />
          <input type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" />
        </div>

        <button className="btn btn-primary auth-submit" type="submit">Create account</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </section>
  );
}
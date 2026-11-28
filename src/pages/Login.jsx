import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Mail, Lock } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    alert("Login interface is ready. Connect the authentication API to sign in.");
  }

  return (
    <section className="auth-section">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-logo"><FileText size={30} /></div>
        <h1>Welcome back</h1>
        <p>Log in to your PDFWALA account.</p>

        <label>Email address</label>
        <div className="input-wrap">
          <Mail size={18} />
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />
        </div>

        <label>Password</label>
        <div className="input-wrap">
          <Lock size={18} />
          <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
        </div>

        <button className="btn btn-primary auth-submit" type="submit">Log in</button>
        <p className="auth-switch">Don't have an account? <Link to="/register">Sign up</Link></p>
      </form>
    </section>
  );
}
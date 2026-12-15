import { useState } from "react";
import { BookOpen, Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
      setError("Enter a valid email address and a password of at least 6 characters.");
      return;
    }
    try {
      await login(email, password, form.get("remember") === "on");
      navigate(location.state?.from || "/", { replace: true });
    } catch (loginError) {
      setError(loginError.message || "We couldn't sign you in.");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link to="/login" className="auth-brand"><span className="brand-mark"><BookOpen size={20} /></span><strong>StudyVault</strong></Link>
        <div className="auth-copy"><span className="eyebrow">WELCOME BACK</span><h1>Your study space,<br />all in one place.</h1><p>Keep course materials organized and make exam preparation a little easier.</p></div>
        <div className="auth-footer">A simpler way to stay on top of your semester.</div>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <div className="mobile-auth-brand"><span className="brand-mark"><BookOpen size={19} /></span><strong>StudyVault</strong></div>
          <h2>Sign in</h2><p className="form-intro">Use your student account to continue.</p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label className="form-label">Email address<input name="email" type="email" autoComplete="email" required placeholder="you@college.edu" /></label>
          <label className="form-label">Password
            <span className="password-wrap"><input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" minLength="6" required placeholder="Enter your password" /><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
          </label>
          <label className="remember-label"><input name="remember" type="checkbox" defaultChecked /> Remember me on this device</label>
          <button type="submit" className="button button-primary button-wide">Sign in</button>
          <p className="auth-switch">New to StudyVault? <Link to="/register">Create an account</Link></p>
          <div className="demo-credentials"><strong>Demo account</strong><span>student@studyvault.com</span><span>studyvault</span></div>
        </form>
      </section>
    </main>
  );
}

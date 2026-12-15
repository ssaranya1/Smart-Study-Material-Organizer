import { useState } from "react";
import { BookOpen } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { departments, semesters } from "../data/sampleData.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (data.password.length < 6) return setError("Choose a password with at least 6 characters.");
    if (data.password !== data.confirmPassword) return setError("The passwords do not match.");
    try {
      await register({ name: data.name.trim(), email: data.email.trim(), password: data.password, department: data.department, semester: data.semester });
      navigate("/", { replace: true });
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel"><Link to="/login" className="auth-brand"><span className="brand-mark"><BookOpen size={20} /></span><strong>StudyVault</strong></Link><div className="auth-copy"><span className="eyebrow">YOUR SEMESTER, ORGANIZED</span><h1>Make room for<br />better learning.</h1><p>Create a study space that keeps your notes, resources, and revision together.</p></div><div className="auth-footer">Built for students, one semester at a time.</div></section>
      <section className="auth-form-wrap">
        <form className="auth-form register-form" onSubmit={submit}>
          <div className="mobile-auth-brand"><span className="brand-mark"><BookOpen size={19} /></span><strong>StudyVault</strong></div>
          <h2>Create your account</h2><p className="form-intro">A few details and you're ready to go.</p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label className="form-label">Full name<input name="name" required maxLength="70" placeholder="Your name" autoComplete="name" /></label>
          <label className="form-label">Email address<input name="email" type="email" required placeholder="you@college.edu" autoComplete="email" /></label>
          <div className="form-grid-two">
            <label className="form-label">Department<select name="department" required defaultValue=""><option value="" disabled>Select department</option>{departments.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="form-label">Semester<select name="semester" required defaultValue=""><option value="" disabled>Select semester</option>{semesters.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <div className="form-grid-two">
            <label className="form-label">Password<input name="password" type="password" minLength="6" required placeholder="At least 6 characters" autoComplete="new-password" /></label>
            <label className="form-label">Confirm password<input name="confirmPassword" type="password" minLength="6" required placeholder="Repeat password" autoComplete="new-password" /></label>
          </div>
          <button type="submit" className="button button-primary button-wide">Create account</button>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="local-data-note">Account details are stored securely on the StudyVault server.</p>
        </form>
      </section>
    </main>
  );
}

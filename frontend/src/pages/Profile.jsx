import { useEffect, useState } from "react";
import { LogOut, Save, UserRound } from "lucide-react";
import PageHeading from "../components/PageHeading.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { departments, semesters } from "../data/sampleData.js";

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { setNotice(""); setError(""); }, [editing]);

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await updateProfile({ ...user, name: data.name.trim(), department: data.department, semester: data.semester });
      setEditing(false);
      setNotice("Your profile has been updated.");
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  return (
    <div className="page-stack">
      <PageHeading title="My Profile" description="Manage the student details shown in your workspace." action={!editing && <button className="button button-outline" onClick={() => setEditing(true)}>Edit profile</button>} />
      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <section className="panel profile-panel">
        <div className="profile-summary"><div className="profile-large-avatar">{(user?.name || "S").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div><div><h2>{user?.name}</h2><p>{user?.email}</p><span className="student-badge"><UserRound size={14} /> Student account</span></div></div>
        {editing ? <form className="profile-form" onSubmit={submit}>
          <label className="form-label">Full name<input name="name" defaultValue={user?.name} required maxLength="70" /></label>
          <label className="form-label">Email address<input type="email" value={user?.email || ""} readOnly disabled /></label>
          <label className="form-label">Department<select name="department" defaultValue={user?.department || departments[0]}>{departments.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="form-label">Semester<select name="semester" defaultValue={user?.semester || semesters[0]}>{semesters.map((item) => <option key={item}>{item}</option>)}</select></label>
          <div className="profile-form-actions"><button type="button" className="button button-outline" onClick={() => setEditing(false)}>Cancel</button><button className="button button-primary" type="submit"><Save size={16} /> Save changes</button></div>
        </form> : <div className="profile-details"><div><span>Department</span><strong>{user?.department || "Not set"}</strong></div><div><span>Current semester</span><strong>{user?.semester || "Not set"}</strong></div><div><span>Email</span><strong>{user?.email}</strong></div></div>}
      </section>
      <section className="panel account-panel"><div><h3>Account session</h3><p>Sign out of this StudyVault demo on this device.</p></div><button className="button button-danger-outline" onClick={logout}><LogOut size={16} /> Logout</button></section>
    </div>
  );
}

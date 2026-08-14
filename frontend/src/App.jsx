import { useEffect, useState } from "react";
import {
  getApplications, createApplication, updateApplication,
  deleteApplication, runMatch, getResumeBullets, createResumeBullet,
} from "./api";
import "./App.css";

const STATUS_OPTIONS = ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER", "REJECTED"];

function ApplicationForm({ onCreated }) {
  const [form, setForm] = useState({ company: "", role: "", job_description: "", deadline: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company || !form.role) return;
    setSubmitting(true);
    try {
      await createApplication({ ...form, deadline: form.deadline || null });
      setForm({ company: "", role: "", job_description: "", deadline: "" });
      onCreated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Add Application</h2>
      <div className="row">
        <input name="company" placeholder="Company" value={form.company} onChange={handleChange} required />
        <input name="role" placeholder="Role" value={form.role} onChange={handleChange} required />
        <input name="deadline" type="date" value={form.deadline} onChange={handleChange} />
      </div>
      <textarea
        name="job_description"
        placeholder="Paste job description here (used for AI matching)"
        value={form.job_description}
        onChange={handleChange}
        rows={4}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? "Adding..." : "Add Application"}
      </button>
    </form>
  );
}

function ApplicationCard({ app, onChanged }) {
  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  const handleStatusChange = async (e) => {
    await updateApplication(app.id, { status: e.target.value });
    onChanged();
  };

  const handleDelete = async () => {
    await deleteApplication(app.id);
    onChanged();
  };

  const handleMatch = async () => {
    setMatching(true);
    try {
      const result = await runMatch(app.id);
      setMatchResult(result);
      onChanged();
    } catch (err) {
      setMatchResult({ error: err.message });
    } finally {
      setMatching(false);
    }
  };

  return (
    <div className="card application">
      <div className="application-header">
        <div>
          <strong>{app.company}</strong> — {app.role}
        </div>
        <select value={app.status} onChange={handleStatusChange}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      {app.deadline && <div className="deadline">Deadline: {app.deadline}</div>}
      {app.match_score !== null && (
        <div className="match-score">Last match score: {(app.match_score * 100).toFixed(1)}%</div>
      )}
      <div className="actions">
        <button onClick={handleMatch} disabled={matching || !app.job_description}>
          {matching ? "Matching..." : "Run AI Match"}
        </button>
        <button className="danger" onClick={handleDelete}>Delete</button>
      </div>
      {matchResult && !matchResult.error && (
        <div className="match-results">
          <div>Overall match: {(matchResult.match_score * 100).toFixed(1)}%</div>
          <ul>
            {matchResult.top_bullets.map((b, i) => (
              <li key={i}>{(b.score * 100).toFixed(1)}% — {b.text}</li>
            ))}
          </ul>
        </div>
      )}
      {matchResult?.error && <div className="error">{matchResult.error}</div>}
    </div>
  );
}

function ResumeBulletForm({ onAdded }) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("Project");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await createResumeBullet({ text, category });
    setText("");
    onAdded();
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Add Resume Bullet</h2>
      <div className="row">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Project</option>
          <option>Experience</option>
          <option>Skill</option>
        </select>
      </div>
      <textarea
        placeholder="e.g. Built a REST API with Django REST Framework..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
      />
      <button type="submit">Add Bullet</button>
    </form>
  );
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [bullets, setBullets] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const [apps, bul] = await Promise.all([getApplications(), getResumeBullets()]);
    setApplications(apps);
    setBullets(bul);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  return (
    <div className="app">
      <header>
        <h1>Smart Application Tracker</h1>
        <p>Track applications and score your resume against each job description.</p>
      </header>

      <div className="grid">
        <div>
          <ApplicationForm onCreated={refresh} />
          <h2 className="section-title">Applications ({applications.length})</h2>
          {loading ? <p>Loading...</p> : applications.map((app) => (
            <ApplicationCard key={app.id} app={app} onChanged={refresh} />
          ))}
        </div>
        <div>
          <ResumeBulletForm onAdded={refresh} />
          <h2 className="section-title">Resume Bullets ({bullets.length})</h2>
          {bullets.map((b) => (
            <div key={b.id} className="card bullet">
              <span className="category">{b.category}</span>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

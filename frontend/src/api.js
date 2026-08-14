const API_BASE = "http://localhost:8000/api";

export async function getApplications() {
  const res = await fetch(`${API_BASE}/applications/`);
  const data = await res.json();
  return data.results ?? data;
}

export async function createApplication(payload) {
  const res = await fetch(`${API_BASE}/applications/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create application");
  return res.json();
}

export async function updateApplication(id, payload) {
  const res = await fetch(`${API_BASE}/applications/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update application");
  return res.json();
}

export async function deleteApplication(id) {
  const res = await fetch(`${API_BASE}/applications/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete application");
}

export async function runMatch(id) {
  const res = await fetch(`${API_BASE}/applications/${id}/match/`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to run match");
  return res.json();
}

export async function getResumeBullets() {
  const res = await fetch(`${API_BASE}/resume-bullets/`);
  const data = await res.json();
  return data.results ?? data;
}

export async function createResumeBullet(payload) {
  const res = await fetch(`${API_BASE}/resume-bullets/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to add bullet");
  return res.json();
}

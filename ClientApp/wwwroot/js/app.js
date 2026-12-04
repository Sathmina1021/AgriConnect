// Shared API routes and helper functions used across all portals
const API = {
  farmer: "/api/farmer",
  supplier: "/api/supplier",
  officer: "/api/officer",
  admin: "/api/admin",
  auth: "/api/auth"
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function statusBadge(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("approve") || s.includes("deliver") || s.includes("available") || s.includes("running") || s.includes("active")) {
    return `<span class="badge badge-green">${esc(status)}</span>`;
  }
  if (s.includes("reject") || s.includes("sold") || s.includes("offline") || s.includes("notselected") || s.includes("disabled")) {
    return `<span class="badge badge-red">${esc(status)}</span>`;
  }
  if (s.includes("confirm") || s.includes("dispatch") || s.includes("transit")) {
    return `<span class="badge badge-blue">${esc(status)}</span>`;
  }
  return `<span class="badge badge-amber">${esc(status)}</span>`;
}

function rolePath(role) {
  switch (role) {
    case "Farmer": return "/farmer/";
    case "Supplier": return "/supplier/";
    case "Officer": return "/officer/";
    case "Admin": return "/admin/";
    default: return "/";
  }
}

async function apiRequest(url, options = {}) {
  const res = await fetch(url, { credentials: "same-origin", ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

function showMsg(elId, text, isError = false) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = `alert ${isError ? "alert-err" : "alert-ok"}`;
  el.style.display = "block";
  setTimeout(() => { el.style.display = "none"; }, 4500);
}

async function logout() {
  await fetch(`${API.auth}/logout`, { method: "POST", credentials: "same-origin" });
  location.href = "/";
}

async function requireRole(expectedRole) {
  try {
    const res = await fetch(`${API.auth}/me`, { credentials: "same-origin" });
    if (!res.ok) {
      location.href = "/";
      return null;
    }
    const user = await res.json();
    if (user.role !== expectedRole) {
      location.href = rolePath(user.role);
      return null;
    }
    const nameEl = document.getElementById("navUserName");
    if (nameEl) nameEl.textContent = user.fullName;
    return user;
  } catch {
    location.href = "/";
    return null;
  }
}

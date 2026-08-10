// Shared state and tiny cross-module helpers for the side panel.
// Owns the mutable session/compose state; other modules read the
// exported live bindings and write through the setters below rather
// than each keeping their own copy.

export const cfg = window.CLIPPER_CONFIG || {};

console.log("Clipper config", {
  supabaseUrl: !!cfg.SUPABASE_URL,
  anonKey: !!cfg.SUPABASE_ANON_KEY,
  aiProxyUrl: !!cfg.AI_PROXY_URL,
  webappUrl: !!cfg.WEBAPP_URL
});

export const supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
export const webappUrl = (cfg.WEBAPP_URL || "").replace(/\/$/, "");

export let currentUser = null;
export let currentProfile = null;
export let pendingClip = null;

export function setCurrentUser(user) {
  currentUser = user;
}

export function setCurrentProfile(profile) {
  currentProfile = profile;
}

export function setPendingClip(clip) {
  pendingClip = clip;
}

export const $ = (id) => document.getElementById(id);

export function escapeHtml(str) {
  return (str || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export function initials(name) {
  return (name || "?").trim().slice(0, 2).toUpperCase();
}

export function slugify() {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

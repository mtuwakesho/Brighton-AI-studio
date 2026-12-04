// ------------------------------------------------------------
// Brighton AI Studio - app logic
// ------------------------------------------------------------
// SECURITY: never put private AI API keys in this file.
// Set API_BASE_URL to YOUR secure backend, which holds the keys
// and forwards requests to the AI provider.
// While it is empty, the app answers with demo text.
// ------------------------------------------------------------
const API_BASE_URL = "";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

function store(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// ---------- Navigation ----------
function go(id) {
  $$(".view").forEach(v => v.classList.toggle("active", v.id === id));
  $$(".bottom button").forEach(b => b.classList.toggle("on", b.dataset.go === id));
  if (id === "history") renderHistory();
  $("main").scrollTop = 0;
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-go]");
  if (t) go(t.dataset.go);
});

// ---------- Profile ----------
function applyName() {
  const name = store("name", "");
  $("#hello").textContent = name ? "Hello " + name + " 👋" : "Hello 👋";
  $("#nameInput").value = name;
}
$("#profileForm").addEventListener("submit", e => {
  e.preventDefault();
  save("name", $("#nameInput").value.trim());
  applyName();
  $("#saved").textContent = "Saved ✓";
});

// ---------- History ----------
function addHistory(tool, prompt, reply) {
  const h = store("history", []);
  h.unshift({ tool, prompt, reply, time: Date.now() });
  save("history", h.slice(0, 100));
}
function renderHistory() {
  const h = store("history", []);
  const box = $("#historyList");
  box.innerHTML = "";
  if (!h.length) { box.innerHTML = '<p class="hint">Nothing here yet.</p>'; return; }
  h.forEach(x => {
    const d = document.createElement("div");
    d.className = "item";
    const b = document.createElement("b");
    b.textContent = x.tool;
    const p = document.createElement("div");
    p.textContent = x.prompt;
    d.append(b, p);
    box.appendChild(d);
  });
}
$("#clearHistory").addEventListener("click", () => { save("history", []); renderHistory(); });

// ---------- AI request ----------
async function askAI(tool, prompt, extra) {
  if (!API_BASE_URL) {
    return "[Demo mode] The " + tool + " tool is not connected to an AI service yet.\n\nYou asked: " + prompt;
  }
  try {
    const res = await fetch(API_BASE_URL + "/" + tool, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, ...extra })
    });
    if (!res.ok) throw new Error("Server error " + res.status);
    const data = await res.json();
    return data.reply || "No reply received.";
  } catch (err) {
    return "Sorry, something went wrong: " + err.message;
  }
}

function bubble(text, who) {
  const d = document.createElement("div");
  d.className = "bubble " + who;
  d.textContent = text;
  $("#chatLog").appendChild(d);
  d.scrollIntoView({ block: "end" });
}

// ---------- Tool forms ----------
$$("form[data-tool]").forEach(form => {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const tool = form.dataset.tool;
    const field = $("input, textarea", form);
    const prompt = field.value.trim();
    if (!prompt) return;
    field.value = "";

    if (tool === "chat") {
      bubble(prompt, "me");
      const reply = await askAI(tool, prompt);
      bubble(reply, "ai");
      addHistory(tool, prompt, reply);
      return;
    }

    const out = $("#" + tool + "Out");
    out.textContent = "Working…";
    const extra = tool === "translator" ? { language: $("#targetLang").value } : {};
    const reply = await askAI(tool, prompt, extra);
    out.textContent = reply;
    addHistory(tool, prompt, reply);
  });
});

applyName();

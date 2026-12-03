(() => {
  const apiKeyInput = document.getElementById("apiKeyInput");
  const authBtn = document.getElementById("authBtn");
  const authStatus = document.getElementById("authStatus");

  function setStatus(msg, cls) {
    authStatus.textContent = msg;
    authStatus.className = "status-text " + (cls || "");
  }

  async function apiFetch(url, options) {
    const res = await fetch(url, { credentials: "same-origin", ...options });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function renderList(elId, rows, formatter) {
    const ul = document.getElementById(elId);
    ul.textContent = "";
    rows.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = formatter(item);
      ul.appendChild(li);
    });
  }

  async function refreshSnapshot() {
    try {
      const s = await apiFetch("/api/experiments/snapshot");
      document.getElementById("countPosts").textContent = String(s.counts.posts);
      document.getElementById("countUsers").textContent = String(s.counts.users);
      document.getElementById("countContacts").textContent = String(s.counts.contacts);
      renderList("postsList", s.posts, (p) => `${p.title} (${p.author}) -> ${p.renderedPreview}`);
      renderList("usersList", s.users, (u) => `${u.name} (Age ${u.age}) - ${u.email}`);
      renderList("contactsList", s.contacts, (c) => `${c.fullName}: ${c.topic} [${c.email}]`);
    } catch (err) {
      setStatus(err.message, "err");
    }
  }

  authBtn.addEventListener("click", async () => {
    try {
      await apiFetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: apiKeyInput.value.trim() }),
      });
      setStatus("Authenticated", "ok");
      await refreshSnapshot();
    } catch (err) {
      setStatus(err.message, "err");
    }
  });

  document.getElementById("exp1Btn").addEventListener("click", async () => {
    try {
      await apiFetch("/api/exp1/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.getElementById("postTitleInput").value.trim(),
          author: document.getElementById("postAuthorInput").value.trim(),
        }),
      });
      setStatus("Exp 01 post saved", "ok");
      await refreshSnapshot();
    } catch (err) {
      setStatus(err.message, "err");
    }
  });

  document.getElementById("exp2Btn").addEventListener("click", async () => {
    try {
      await apiFetch("/api/exp2/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById("userNameInput").value.trim(),
          age: Number(document.getElementById("userAgeInput").value),
          email: document.getElementById("userEmailInput").value.trim(),
        }),
      });
      setStatus("Exp 02 record validated & stored", "ok");
      await refreshSnapshot();
    } catch (err) {
      setStatus(err.message, "err");
    }
  });

  document.getElementById("exp7Btn").addEventListener("click", async () => {
    try {
      await apiFetch("/api/exp7/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: document.getElementById("contactNameInput").value.trim(),
          email: document.getElementById("contactEmailInput").value.trim(),
          topic: document.getElementById("contactTopicInput").value.trim(),
        }),
      });
      setStatus("Exp 07-08 contact stored", "ok");
      await refreshSnapshot();
    } catch (err) {
      setStatus(err.message, "err");
    }
  });
})();

(() => {
  "use strict";

  const STORAGE_KEY = "fleed-ideas-v1";

  /* ---------- nav ---------- */
  const nav = document.getElementById("side-nav");
  const dot = document.getElementById("nav-dot");
  const items = {
    add: document.getElementById("nav-add"),
    delete: document.getElementById("nav-delete"),
    draw: document.getElementById("nav-draw"),
    connect: document.getElementById("nav-connect"),
    customise: document.getElementById("nav-customise")
  };
  const tonePopover = document.getElementById("tone-popover");
  const connectionsLayer = document.getElementById("connections-layer");

  let pinned = false;
  let connectMode = false;
  let connectSource = null;

  function setOpen(open) {
    if (open) {
      nav.classList.add("open");
      dot.classList.add("open");
      dot.setAttribute("aria-expanded", "true");
    } else {
      nav.classList.remove("open");
      dot.classList.remove("open");
      dot.setAttribute("aria-expanded", "false");
    }
  }

  nav.addEventListener("mouseenter", () => { if (!pinned) setOpen(true); });
  nav.addEventListener("mouseleave", () => { if (!pinned) setOpen(false); });
  dot.addEventListener("click", (ev) => {
    ev.stopPropagation();
    dot.classList.add("ripple");
    setTimeout(() => dot.classList.remove("ripple"), 550);
    pinned = !pinned;
    setOpen(pinned);
  });

  /* ---------- idea board (persistent, infinite canvas) ---------- */
  const tones = ["butter", "blue", "rose", "mint"];
  const seedIdeas = [
    "build a claude code agent that reviews pull requests",
    "mcp server connecting local files to any ai assistant",
    "turn a transcript into an instant before/after demo reel",
    "multi-model council: plan with one, build with another, review with a third",
    "zero-spend ai stack: free models, local tools, no credit card",
    "instant remix: take any project preview and reskin it in one click",
    "before/after slider shows real transformation, not polished marketing",
    "tactile idea board: drag to relate, remix to apply"
  ];

  function randomTone() { return tones[Math.floor(Math.random() * tones.length)]; }
  function randomPos() {
    return {
      x: Math.max(20, Math.floor(Math.random() * (window.innerWidth - 220))),
      y: Math.max(20, Math.floor(Math.random() * (window.innerHeight - 180)))
    };
  }

  let notes = [];
  let connections = [];

  function save() {
    try {
      const payload = {
        notes: notes.map((n) => ({ id: n.id, text: n.text, tone: n.tone, x: n.x, y: n.y })),
        connections: connections
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function createNote(text, tone, x, y, id) {
    const noteId = id || crypto.randomUUID();
    const note = document.createElement("article");
    note.className = "idea-note";
    note.setAttribute("data-note-id", noteId);
    note.setAttribute("data-tone", tone || randomTone());
    note.style.left = x + "px";
    note.style.top = y + "px";
    note.style.setProperty("--note-angle", (((Math.random() * 4) - 2) * 1.2) + "deg");

    const p = document.createElement("p");
    p.className = "idea-text";
    p.textContent = text;
    p.contentEditable = "true";
    p.setAttribute("role", "textbox");
    p.setAttribute("aria-multiline", "true");

    const del = document.createElement("button");
    del.className = "idea-del";
    del.type = "button";
    del.setAttribute("aria-label", "delete idea");
    del.textContent = "✕";

    const actions = document.createElement("div");
    actions.className = "idea-actions";
    actions.append(del);
    note.append(p, actions);
    document.body.append(note);

    const record = { id: noteId, text, tone: note.getAttribute("data-tone"), x, y, node: note };
    notes.push(record);

    p.addEventListener("input", () => {
      record.text = p.textContent;
      save();
    });

    del.addEventListener("click", (ev) => {
      ev.stopPropagation();
      note.remove();
      notes = notes.filter((n) => n.id !== noteId);
      connections = connections.filter((c) => c.from !== noteId && c.to !== noteId);
      renderConnections();
      save();
    });

    attachDrag(note, record);
    return record;
  }

  /* ---------- subtle parallax tilt on notes ---------- */
  window.addEventListener("pointermove", (ev) => {
    const x = (ev.clientX / window.innerWidth - 0.5) * 2;
    const y = (ev.clientY / window.innerHeight - 0.5) * 2;
    notes.forEach((n) => {
      const rect = n.node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (ev.clientX - cx) / 400;
      const dy = (ev.clientY - cy) / 400;
      n.node.style.transform = `rotate(${dy * 2}deg) translate(${dx * 2}px,${dy * 2}px)`;
    });
  });

  function attachDrag(note, record) {
    let active = false;
    let startX, startY, origX, origY;
    note.addEventListener("pointerdown", (ev) => {
      if (ev.target.tagName === "BUTTON") return;
      if (connectMode) {
        if (connectSource && connectSource.id !== record.id) {
          addConnection(connectSource.id, record.id);
          connectSource = null;
          connectMode = false;
          items.connect.classList.remove("active");
          items.connect.setAttribute("aria-pressed", "false");
          pinned = false;
          setOpen(false);
          document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
          return;
        }
        connectSource = record;
        note.style.zIndex = 55;
        note.classList.add("connect-source");
        return;
      }
      active = true;
      note.style.zIndex = 50;
      const rect = note.getBoundingClientRect();
      origX = rect.left; origY = rect.top;
      startX = ev.clientX; startY = ev.clientY;
      note.setPointerCapture(ev.pointerId);
    });
    window.addEventListener("pointermove", (ev) => {
      if (!active) return;
      const nx = origX + ev.clientX - startX;
      const ny = origY + ev.clientY - startY;
      note.style.left = nx + "px";
      note.style.top = ny + "px";
      record.x = nx; record.y = ny;
      save();
    });
    window.addEventListener("pointerup", () => {
      active = false;
      renderConnections();
    });
    window.addEventListener("pointercancel", () => { active = false; });
  }

  function addRandomNote() {
    const text = seedIdeas[Math.floor(Math.random() * seedIdeas.length)];
    const pos = randomPos();
    createNote(text, null, pos.x, pos.y);
    save();
  }

  function addConnection(fromId, toId) {
    if (fromId === toId) return;
    if (connections.some((c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId))) return;
    connections.push({ from: fromId, to: toId });
    renderConnections();
    save();
  }

  items.add.addEventListener("click", addRandomNote);
  items.delete.addEventListener("click", () => {
    document.querySelectorAll(".idea-note").forEach((n) => n.remove());
    notes = [];
    connections = [];
    renderConnections();
    save();
  });

  items.connect.addEventListener("click", (ev) => {
    ev.stopPropagation();
    connectMode = !connectMode;
    items.connect.classList.toggle("active", connectMode);
    items.connect.setAttribute("aria-pressed", String(connectMode));
    if (connectMode) {
      connectSource = null;
      setOpen(true);
      pinned = true;
    } else {
      connectSource = null;
      document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
    }
  });

  /* ---------- customise / tones ---------- */
  let customiseOpen = false;
  items.customise.addEventListener("click", () => {
    customiseOpen = !customiseOpen;
    tonePopover.classList.toggle("open", customiseOpen);
  });
  document.getElementById("tone-close").addEventListener("click", () => {
    customiseOpen = false;
    tonePopover.classList.remove("open");
  });
  tonePopover.querySelectorAll(".tone-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tone = btn.getAttribute("data-tone");
      notes.forEach((n) => {
        n.tone = tone;
        n.node.setAttribute("data-tone", tone);
      });
      save();
      customiseOpen = false;
      tonePopover.classList.remove("open");
    });
  });

  /* ---------- drawing overlay ---------- */
  const overlay = document.getElementById("draw-overlay");
  const canvas = document.querySelector(".draw-canvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    renderConnections();
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  items.draw.addEventListener("click", () => {
    const active = !overlay.classList.contains("active");
    overlay.classList.toggle("active", active);
    items.draw.setAttribute("aria-pressed", String(active));
    items.draw.classList.toggle("active", active);
    if (active) { connectMode = false; items.connect.classList.remove("active"); items.connect.setAttribute("aria-pressed", "false"); pinned = false; setOpen(false); }
  });

  canvas.addEventListener("pointerdown", (ev) => {
    if (!overlay.classList.contains("active")) return;
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(ev.clientX, ev.clientY);
    canvas.setPointerCapture(ev.pointerId);
  });
  window.addEventListener("pointermove", (ev) => {
    if (!drawing) return;
    ctx.lineTo(ev.clientX, ev.clientY);
    ctx.stroke();
  });
  window.addEventListener("pointerup", () => { drawing = false; });
  window.addEventListener("pointercancel", () => { drawing = false; });
  window.addEventListener("keydown", (ev) => {
    const typing = ev.target instanceof Element && (
      ev.target.matches("input,textarea,select,[contenteditable=true]") ||
      ev.target.closest("[contenteditable=true]")
    );
    if (ev.metaKey || ev.ctrlKey) {
      if (ev.key === "k" && !typing) { ev.preventDefault(); addRandomNote(); }
      if (ev.key === "\\") { ev.preventDefault(); pinned = !pinned; setOpen(pinned); dot.classList.add("ripple"); setTimeout(() => dot.classList.remove("ripple"), 550); }
      if (ev.key === "c") { ev.preventDefault(); connectMode = !connectMode; items.connect.classList.toggle("active", connectMode); items.connect.setAttribute("aria-pressed", String(connectMode)); if (connectMode) { setOpen(true); pinned = true; connectSource = null; } else { connectSource = null; document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source")); } }
    }
    if (ev.key === "Escape") {
      overlay.classList.remove("active");
      items.draw.setAttribute("aria-pressed", "false");
      items.draw.classList.remove("active");
      connectMode = false;
      items.connect.classList.remove("active");
      items.connect.setAttribute("aria-pressed", "false");
      connectSource = null;
      document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
    }
  });

  ctx.strokeStyle = "rgba(89, 108, 190, .55)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  function renderConnections() {
    const lines = connectionsLayer;
    lines.innerHTML = "";
    connections.forEach((c) => {
      const from = notes.find((n) => n.id === c.from);
      const to = notes.find((n) => n.id === c.to);
      if (!from || !to) return;
      const fx = from.x + 95;
      const fy = from.y + 55;
      const tx = to.x + 95;
      const ty = to.y + 55;
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("width", window.innerWidth);
      svg.setAttribute("height", window.innerHeight);
      svg.style.position = "absolute";
      svg.style.top = "0";
      svg.style.left = "0";
      svg.style.pointerEvents = "none";
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("class", "connection-line");
      line.setAttribute("x1", fx);
      line.setAttribute("y1", fy);
      line.setAttribute("x2", tx);
      line.setAttribute("y2", ty);
      svg.appendChild(line);
      lines.appendChild(svg);
    });
  }

  /* ---------- load persistent notes or seed ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) throw new Error("none");
      const payload = JSON.parse(raw);
      if (!payload || !Array.isArray(payload.notes)) throw new Error("bad");
      payload.notes.forEach((n) => {
        if (!n || typeof n.text !== "string") return;
        createNote(n.text, n.tone || randomTone(), n.x ?? randomPos().x, n.y ?? randomPos().y, n.id);
      });
      connections = Array.isArray(payload.connections) ? payload.connections : [];
      renderConnections();
    } catch (e) {
      seedIdeas.forEach((text, i) => {
        const pos = randomPos();
        createNote(text, tones[i % tones.length], pos.x, pos.y);
      });
      save();
    }
  }
  load();
})();
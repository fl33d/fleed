(() => {
  "use strict";

  const STORAGE_KEY = "fleed-ideas-v1";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nav = document.getElementById("side-nav");
  const dot = document.getElementById("nav-dot");
  const navItemsWrap = document.getElementById("nav-items");
  const navLens = document.getElementById("nav-lens");
  const navButtons = Array.from(navItemsWrap.querySelectorAll(".nav-item"));
  const items = {
    add: document.getElementById("nav-add"),
    draw: document.getElementById("nav-draw"),
    connect: document.getElementById("nav-connect"),
    customise: document.getElementById("nav-customise"),
    delete: document.getElementById("nav-delete")
  };
  const tonePopover = document.getElementById("tone-popover");
  const connectionsLayer = document.getElementById("connections-layer");

  let pinned = false;
  let connectMode = false;
  let connectSource = null;

  function setOpen(open) {
    nav.classList.toggle("open", open);
    dot.setAttribute("aria-expanded", String(open));
    if (!open) resetWave();
  }

  /* ---------- Serpantinum parabolic wave + sliding GlassLens ---------- */
  function resetWave() {
    navLens.classList.remove("visible");
    navButtons.forEach((btn) => {
      btn.style.removeProperty("--wave-scale");
      btn.style.removeProperty("--wave-x");
    });
  }

  function updateWave(pointerY) {
    if (reducedMotion) return;
    let closest = null;
    let closestDist = Infinity;
    navButtons.forEach((btn) => {
      const r = btn.getBoundingClientRect();
      const center = r.top + r.height / 2;
      const dist = Math.abs(pointerY - center);
      const influence = Math.exp(-(dist * dist) / (2 * 26 * 26));
      const scale = 1 + 0.24 * influence;
      const shiftX = -2.2 * influence;
      btn.style.setProperty("--wave-scale", scale.toFixed(3));
      btn.style.setProperty("--wave-x", shiftX.toFixed(2) + "px");
      if (dist < closestDist) {
        closestDist = dist;
        closest = btn;
      }
    });
    if (closest) {
      navLens.style.transform = `translateY(${closest.offsetTop}px)`;
      navLens.classList.add("visible");
    }
  }

  nav.addEventListener("mouseenter", () => { if (!pinned) setOpen(true); });
  nav.addEventListener("mouseleave", () => {
    if (!pinned) setOpen(false);
    else resetWave();
  });
  navItemsWrap.addEventListener("pointermove", (ev) => updateWave(ev.clientY));
  navItemsWrap.addEventListener("pointerleave", resetWave);

  navButtons.forEach((btn) => {
    btn.addEventListener("focus", () => {
      navLens.style.transform = `translateY(${btn.offsetTop}px)`;
      navLens.classList.add("visible");
    });
  });

  dot.addEventListener("click", (ev) => {
    ev.stopPropagation();
    pinned = !pinned;
    setOpen(pinned);
  });

  /* ---------- idea notes (persistent, infinite canvas) ---------- */
  const tones = ["butter", "blue", "rose", "mint"];
  const seedIdeas = [
    "claude code agent for pr reviews",
    "zero-spend ai stack",
    "drag to relate ideas"
  ];

  function randomTone() { return tones[Math.floor(Math.random() * tones.length)]; }

  function defaultSeedPos(index) {
    const maxX = Math.max(16, window.innerWidth - 172);
    if (window.innerWidth < 768) {
      const mainEl = document.querySelector("main");
      const startY = mainEl ? Math.ceil(mainEl.getBoundingClientRect().bottom + 24) : 340;
      const x = Math.min(maxX, 18 + (index % 2) * Math.max(120, Math.floor((window.innerWidth - 196))));
      return { x, y: startY + Math.floor(index / 2) * 76 };
    }
    const baseX = Math.min(maxX - 40, Math.max(560, window.innerWidth * 0.62));
    return {
      x: Math.round(baseX + (index % 2) * 32),
      y: Math.round(48 + index * 86)
    };
  }

  function randomPos() {
    const maxX = Math.max(16, window.innerWidth - 172);
    const minX = window.innerWidth < 768 ? 16 : Math.min(540, maxX);
    const maxY = Math.max(140, window.innerHeight - 120);
    let best = { x: minX, y: 48 };
    let bestScore = -1;
    for (let i = 0; i < 16; i++) {
      const cx = Math.floor(minX + Math.random() * Math.max(1, maxX - minX));
      const cy = Math.floor(32 + Math.random() * Math.max(120, maxY - 32));
      const minDist = notes.reduce((acc, n) => {
        const d = Math.hypot(cx - n.x, cy - n.y);
        return Math.min(acc, d);
      }, Infinity);
      if (minDist > bestScore) {
        bestScore = minDist;
        best = { x: cx, y: cy };
      }
    }
    return best;
  }

  let notes = [];
  let connections = [];
  let topZ = 3;

  function save() {
    try {
      const payload = {
        notes: notes.map((n) => ({ id: n.id, text: n.text, tone: n.tone, x: n.x, y: n.y })),
        connections
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function createNote(text, tone, x, y, id) {
    const noteId = id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
    const note = document.createElement("article");
    note.className = "idea-note";
    note.setAttribute("data-note-id", noteId);
    note.setAttribute("data-tone", tone || randomTone());
    note.style.left = x + "px";
    note.style.top = y + "px";
    note.style.setProperty("--note-angle", (((Math.random() * 3) - 1.5)).toFixed(2) + "deg");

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

    note.append(p, del);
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

  function attachDrag(note, record) {
    let active = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    note.addEventListener("pointerdown", (ev) => {
      if (ev.target.tagName === "BUTTON") return;
      if (connectMode) {
        ev.preventDefault();
        if (connectSource && connectSource.id !== record.id) {
          addConnection(connectSource.id, record.id);
          connectSource = null;
          connectMode = false;
          items.connect.classList.remove("active");
          items.connect.setAttribute("aria-pressed", "false");
          document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
          return;
        }
        connectSource = record;
        document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
        note.classList.add("connect-source");
        return;
      }
      if (ev.target.closest("[contenteditable=true]") && document.activeElement === ev.target) return;
      active = true;
      note.style.zIndex = String(++topZ);
      origX = record.x;
      origY = record.y;
      startX = ev.clientX;
      startY = ev.clientY;
      note.setPointerCapture(ev.pointerId);
    });

    note.addEventListener("pointermove", (ev) => {
      if (!active) return;
      const nx = origX + ev.clientX - startX;
      const ny = origY + ev.clientY - startY;
      note.style.left = nx + "px";
      note.style.top = ny + "px";
      record.x = nx;
      record.y = ny;
      renderConnections();
    });

    const endDrag = () => {
      if (!active) return;
      active = false;
      save();
      renderConnections();
    };
    note.addEventListener("pointerup", endDrag);
    note.addEventListener("pointercancel", endDrag);
  }

  function addRandomNote() {
    const text = seedIdeas[Math.floor(Math.random() * seedIdeas.length)];
    const pos = randomPos();
    const rec = createNote(text, null, pos.x, pos.y);
    save();
    const p = rec.node.querySelector(".idea-text");
    if (p) {
      p.focus();
      const range = document.createRange();
      range.selectNodeContents(p);
      const sel = window.getSelection();
      if (sel) { sel.removeAllRanges(); sel.addRange(range); }
    }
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
    connectSource = null;
    document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
  });

  /* ---------- customise / tones ---------- */
  let customiseOpen = false;
  function setCustomiseOpen(open) {
    customiseOpen = open;
    tonePopover.classList.toggle("open", open);
    items.customise.setAttribute("aria-expanded", String(open));
  }

  items.customise.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setCustomiseOpen(!customiseOpen);
  });

  tonePopover.querySelectorAll(".tone-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tone = btn.getAttribute("data-tone");
      notes.forEach((n) => {
        n.tone = tone;
        n.node.setAttribute("data-tone", tone);
      });
      save();
      setCustomiseOpen(false);
    });
  });

  document.addEventListener("click", (ev) => {
    if (customiseOpen && !tonePopover.contains(ev.target) && ev.target !== items.customise) {
      setCustomiseOpen(false);
    }
  });

  /* ---------- drawing overlay ---------- */
  const overlay = document.getElementById("draw-overlay");
  const canvas = document.querySelector(".draw-canvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let strokeColor = "rgba(76, 79, 143, .7)";

  function applyStrokeStyle() {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    applyStrokeStyle();
    renderConnections();
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  items.draw.addEventListener("click", () => {
    const active = !overlay.classList.contains("active");
    overlay.classList.toggle("active", active);
    items.draw.setAttribute("aria-pressed", String(active));
    items.draw.classList.toggle("active", active);
    if (active) {
      connectMode = false;
      items.connect.classList.remove("active");
      items.connect.setAttribute("aria-pressed", "false");
    }
  });

  overlay.querySelectorAll(".draw-color").forEach((btn) => {
    btn.addEventListener("click", () => {
      strokeColor = btn.getAttribute("data-color");
      applyStrokeStyle();
    });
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
      if (ev.key === "\\") { ev.preventDefault(); pinned = !pinned; setOpen(pinned); }
      if (ev.key === "c" && !typing) {
        ev.preventDefault();
        connectMode = !connectMode;
        items.connect.classList.toggle("active", connectMode);
        items.connect.setAttribute("aria-pressed", String(connectMode));
        connectSource = null;
        document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
      }
    }
    if (ev.key === "Escape") {
      overlay.classList.remove("active");
      items.draw.setAttribute("aria-pressed", "false");
      items.draw.classList.remove("active");
      connectMode = false;
      items.connect.classList.remove("active");
      items.connect.setAttribute("aria-pressed", "false");
      connectSource = null;
      setCustomiseOpen(false);
      document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
    }
  });

  function renderConnections() {
    connectionsLayer.innerHTML = "";
    if (!connections.length) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", String(window.innerWidth));
    svg.setAttribute("height", String(window.innerHeight));
    svg.style.position = "absolute";
    svg.style.inset = "0";
    svg.style.pointerEvents = "none";

    connections.forEach((c) => {
      const from = notes.find((n) => n.id === c.from);
      const to = notes.find((n) => n.id === c.to);
      if (!from || !to) return;
      const fr = from.node.getBoundingClientRect();
      const tr = to.node.getBoundingClientRect();
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("class", "connection-line");
      line.setAttribute("x1", String(fr.left + fr.width / 2));
      line.setAttribute("y1", String(fr.top + fr.height / 2));
      line.setAttribute("x2", String(tr.left + tr.width / 2));
      line.setAttribute("y2", String(tr.top + tr.height / 2));
      svg.appendChild(line);
    });
    connectionsLayer.appendChild(svg);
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
        const pos = defaultSeedPos(i);
        createNote(text, tones[i % tones.length], pos.x, pos.y);
      });
      save();
    }
  }
  load();
})();

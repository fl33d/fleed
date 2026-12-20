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
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
  }

  let pinned = false;
  let dotPointerDown = false;
  let toolsPointerInside = false;
  let inputModality = "pointer";
  let connectMode = false;
  let connectSource = null;

  function setConnectMode(enabled) {
    connectMode = enabled;
    connectSource = null;
    items.connect.classList.toggle("active", enabled);
    items.connect.setAttribute("aria-pressed", String(enabled));
    // Only one tool active at a time
    if (enabled) {
      setDrawActive(false);
    }
    document.querySelectorAll(".idea-note.connect-source").forEach((note) => {
      note.classList.remove("connect-source");
    });
  }

  function setOpen(open) {
    nav.classList.toggle("open", open);
    dot.setAttribute("aria-expanded", String(open));
    dot.setAttribute("aria-label", open ? "close idea tools" : "open idea tools");
    dot.title = open ? "close idea tools" : "open idea tools";
    navItemsWrap.inert = !open;
    navItemsWrap.setAttribute("aria-hidden", String(!open));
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

  // Treat the tone picker as part of the dock, even though it is positioned
  // beside it. This prevents the dock collapsing while the picker is used.
  function focusWithinTools() {
    return inputModality === "keyboard" &&
      (nav.contains(document.activeElement) || tonePopover.contains(document.activeElement));
  }

  document.addEventListener("keydown", (ev) => {
    if (!["Shift", "Control", "Alt", "Meta"].includes(ev.key)) inputModality = "keyboard";
  }, true);
  document.addEventListener("pointerdown", () => { inputModality = "pointer"; }, true);
  function closeToolsIfOutside() {
    if (pinned || toolsPointerInside || focusWithinTools()) return;
    nav.classList.remove("hover-open");
    setOpen(false);
  }

  // Mouse/pen hover opens the dock; touch uses an explicit tap so :hover
  // cannot leave the pill stuck open on mobile.
  nav.addEventListener("pointerenter", (ev) => {
    if (ev.pointerType !== "mouse" && ev.pointerType !== "pen") return;
    inputModality = "pointer";
    toolsPointerInside = true;
    nav.classList.add("hover-open");
    if (!pinned) setOpen(true);
  });
  nav.addEventListener("pointerleave", (ev) => {
    if (ev.relatedTarget && tonePopover.contains(ev.relatedTarget)) return;
    toolsPointerInside = false;
    if (!pinned && !focusWithinTools()) closeToolsIfOutside();
    else resetWave();
  });
  tonePopover.addEventListener("pointerenter", (ev) => {
    if (ev.pointerType !== "mouse" && ev.pointerType !== "pen") return;
    inputModality = "pointer";
    toolsPointerInside = true;
  });
  tonePopover.addEventListener("pointerleave", (ev) => {
    if (ev.relatedTarget && nav.contains(ev.relatedTarget)) return;
    toolsPointerInside = false;
    closeToolsIfOutside();
  });
  nav.addEventListener("focusin", (ev) => {
    // Do not move the touch target while a tap on the collapsed dot is in flight.
    if (ev.target === dot && dotPointerDown) return;
    setOpen(true);
  });
  nav.addEventListener("focusout", (ev) => {
    if (ev.relatedTarget && (nav.contains(ev.relatedTarget) || tonePopover.contains(ev.relatedTarget))) return;
    requestAnimationFrame(closeToolsIfOutside);
  });
  tonePopover.addEventListener("focusin", () => setOpen(true));
  tonePopover.addEventListener("focusout", (ev) => {
    if (ev.relatedTarget && (nav.contains(ev.relatedTarget) || tonePopover.contains(ev.relatedTarget))) return;
    requestAnimationFrame(closeToolsIfOutside);
  });
  function dismissPinnedDock(ev) {
    if (pinned && !nav.contains(ev.target) && !tonePopover.contains(ev.target)) {
      pinned = false;
      if (nav.contains(document.activeElement) || tonePopover.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      setOpen(false);
    }
  }
  document.addEventListener("pointerdown", dismissPinnedDock);
  // Some touch browsers synthesize click without a pointerdown on the page.
  document.addEventListener("click", dismissPinnedDock);
  navItemsWrap.addEventListener("pointermove", (ev) => updateWave(ev.clientY));
  navItemsWrap.addEventListener("pointerleave", resetWave);
  setOpen(false);

  navButtons.forEach((btn) => {
    btn.addEventListener("focus", () => {
      navLens.style.transform = `translateY(${btn.offsetTop}px)`;
      navLens.classList.add("visible");
    });
  });

  dot.addEventListener("pointerdown", () => { dotPointerDown = true; });
  dot.addEventListener("pointercancel", () => { dotPointerDown = false; });
  dot.addEventListener("click", (ev) => {
    dotPointerDown = false;
    ev.stopPropagation();
    if (nav.classList.contains("open") || nav.classList.contains("hover-open")) {
      pinned = false;
      nav.classList.remove("hover-open");
      toolsPointerInside = false;
      if (nav.contains(document.activeElement)) document.activeElement.blur();
      setOpen(false);
      return;
    }
    pinned = true;
    setOpen(true);
  });

  /* ---------- idea notes (Apple Freeform-style, persistent) ---------- */
  const tones = ["butter", "blue", "rose", "mint"];
  const seedIdeas = [
    "try a claude code agent on pr reviews",
    "keep everything running for free",
    "drag notes around, double-click anywhere to drop one"
  ];

  function randomTone() { return tones[Math.floor(Math.random() * tones.length)]; }

  function defaultSeedPos(index) {
    const maxX = Math.max(16, window.innerWidth - 178);
    if (window.innerWidth < 768) {
      const mainEl = document.querySelector("main");
      const startY = window.scrollY + (mainEl ? Math.ceil(mainEl.getBoundingClientRect().bottom + 24) : 340);
      const x = Math.min(maxX, 20 + (index % 2) * Math.max(120, Math.floor(window.innerWidth - 202)));
      return { x, y: startY + Math.floor(index / 2) * 76 };
    }
    const baseX = Math.min(maxX - 40, Math.max(540, window.innerWidth * 0.60));
    return {
      x: Math.round(baseX + (index % 2) * 32),
      y: Math.round(window.scrollY + 48 + index * 86)
    };
  }

  function randomPos() {
    const maxX = Math.max(16, window.innerWidth - 178);
    const minX = window.innerWidth < 768 ? 16 : Math.min(520, maxX);
    const minY = window.scrollY + 32;
    const maxY = window.scrollY + Math.max(140, window.innerHeight - 120);
    let best = { x: minX, y: minY };
    let bestScore = -1;
    for (let i = 0; i < 16; i++) {
      const cx = Math.floor(minX + Math.random() * Math.max(1, maxX - minX));
      const cy = Math.floor(minY + Math.random() * Math.max(120, maxY - minY));
      const minDist = notes.reduce((acc, n) => Math.min(acc, Math.hypot(cx - n.x, cy - n.y)), Infinity);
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

    const p = document.createElement("p");
    p.className = "idea-text";
    p.textContent = text;
    p.contentEditable = "true";
    p.setAttribute("role", "textbox");
    p.setAttribute("aria-label", "Idea note");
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
      if (connectSource && connectSource.id === noteId) {
        connectSource = null;
        note.classList.remove("connect-source");
      }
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
      if (ev.target.closest("button") || ev.isPrimary === false) return;
      if (connectMode) {
        ev.preventDefault();
        if (connectSource && connectSource.id !== record.id) {
          addConnection(connectSource.id, record.id);
          setConnectMode(false);
          return;
        }
        connectSource = record;
        document.querySelectorAll(".idea-note").forEach((n) => n.classList.remove("connect-source"));
        note.classList.add("connect-source");
        return;
      }
      if (ev.target.closest("[contenteditable=true]")) return;
      active = true;
      note.classList.add("dragging");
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
      note.classList.remove("dragging");
      save();
      renderConnections();
    };
    note.addEventListener("pointerup", endDrag);
    note.addEventListener("pointercancel", endDrag);
  }

  function focusAndSelect(rec) {
    const p = rec.node.querySelector(".idea-text");
    if (!p) return;
    p.focus();
    const range = document.createRange();
    range.selectNodeContents(p);
    const sel = window.getSelection();
    if (sel) { sel.removeAllRanges(); sel.addRange(range); }
  }

  function addRandomNote() {
    const text = seedIdeas[Math.floor(Math.random() * seedIdeas.length)];
    const pos = randomPos();
    const rec = createNote(text, null, pos.x, pos.y);
    save();
    focusAndSelect(rec);
  }

  /* Double-click open canvas to drop a new note right there */
  document.addEventListener("dblclick", (ev) => {
    if (ev.target.closest("main,nav,.idea-note,.tone-popover,.draw-overlay")) return;
    const x = Math.max(16, Math.min(window.innerWidth - 178, ev.clientX - 80));
    const y = Math.max(16, window.scrollY + ev.clientY - 20);
    const rec = createNote("new idea", null, x, y);
    save();
    focusAndSelect(rec);
  });

  function addConnection(fromId, toId) {
    if (fromId === toId) return;
    if (connections.some((c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId))) return;
    connections.push({ from: fromId, to: toId });
    renderConnections();
    save();
    showToast("connected");
  }

  items.add.addEventListener("click", addRandomNote);

  items.delete.addEventListener("click", () => {
    setConnectMode(false);
    document.querySelectorAll(".idea-note").forEach((n) => n.remove());
    notes = [];
    connections = [];
    renderConnections();
    save();
    showToast("cleared");
  });

  items.connect.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setConnectMode(!connectMode);
    if (connectMode) showToast("click two notes to connect");
  });

  /* ---------- customise / tones ---------- */
  let customiseOpen = false;
  function setCustomiseOpen(open, restoreFocus = false) {
    const focusWasInside = tonePopover.contains(document.activeElement);
    customiseOpen = open;
    tonePopover.classList.toggle("open", open);
    tonePopover.inert = !open;
    tonePopover.setAttribute("aria-hidden", String(!open));
    items.customise.setAttribute("aria-expanded", String(open));
    if (!open && focusWasInside) {
      if (restoreFocus) items.customise.focus();
      else document.activeElement.blur();
    }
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
      setCustomiseOpen(false, true);
    });
  });

  document.addEventListener("click", (ev) => {
    if (customiseOpen && !tonePopover.contains(ev.target) && ev.target !== items.customise) {
      setCustomiseOpen(false);
    }
  });

  /* ---------- drawing overlay with smooth quadratic ink ---------- */
  const overlay = document.getElementById("draw-overlay");
  const canvas = document.querySelector(".draw-canvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let lastPt = null;
  let strokeColor = "#4c4f8f";

  function applyStrokeStyle() {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function resizeCanvas() {
    // Preserve existing ink and render at device resolution. Resizing a canvas
    // resets its bitmap and context, so copy the old bitmap before resizing.
    const previous = document.createElement("canvas");
    const previousWidth = canvas.width;
    const previousHeight = canvas.height;
    if (previousWidth && previousHeight) {
      previous.width = previousWidth;
      previous.height = previousHeight;
      previous.getContext("2d").drawImage(canvas, 0, 0);
    }

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    applyStrokeStyle();

    if (previousWidth && previousHeight) {
      ctx.drawImage(previous, 0, 0, previousWidth, previousHeight, 0, 0, window.innerWidth, window.innerHeight);
    }
    renderConnections();
  }
  function clampNotePositions() {
    const maxX = Math.max(16, window.innerWidth - 178);
    let changed = false;
    notes.forEach((note) => {
      const nextX = Math.max(16, Math.min(note.x, maxX));
      const nextY = Math.max(16, note.y);
      if (nextX !== note.x || nextY !== note.y) {
        note.x = nextX;
        note.y = nextY;
        note.node.style.left = nextX + "px";
        note.node.style.top = nextY + "px";
        changed = true;
      }
    });
    if (changed) save();
    renderConnections();
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    clampNotePositions();
  });
  resizeCanvas();

  function setDrawActive(active) {
    overlay.classList.toggle("active", active);
    items.draw.setAttribute("aria-pressed", String(active));
    items.draw.classList.toggle("active", active);
    if (active) {
      setConnectMode(false);
    } else {
      drawing = false;
      lastPt = null;
      if (overlay.contains(document.activeElement)) items.draw.focus();
    }
  }

  items.draw.addEventListener("click", () => setDrawActive(!overlay.classList.contains("active")));
  document.getElementById("draw-done").addEventListener("click", () => setDrawActive(false));
  document.getElementById("draw-clear").addEventListener("click", () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  });

  const colorBtns = Array.from(overlay.querySelectorAll(".draw-color"));
  colorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      colorBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      strokeColor = btn.getAttribute("data-color");
      applyStrokeStyle();
    });
  });

  canvas.addEventListener("pointerdown", (ev) => {
    if (!overlay.classList.contains("active") || ev.button !== 0 || ev.isPrimary === false) return;
    drawing = true;
    lastPt = { x: ev.clientX, y: ev.clientY };
    ctx.beginPath();
    ctx.moveTo(lastPt.x, lastPt.y);
    canvas.setPointerCapture(ev.pointerId);
  });
  window.addEventListener("pointermove", (ev) => {
    if (!overlay.classList.contains("active") || !drawing || !lastPt) return;
    const midX = (lastPt.x + ev.clientX) / 2;
    const midY = (lastPt.y + ev.clientY) / 2;
    ctx.quadraticCurveTo(lastPt.x, lastPt.y, midX, midY);
    ctx.stroke();
    lastPt = { x: ev.clientX, y: ev.clientY };
  });
  window.addEventListener("pointerup", () => { drawing = false; lastPt = null; });
  window.addEventListener("pointercancel", () => { drawing = false; lastPt = null; });

  window.addEventListener("keydown", (ev) => {
    const typing = ev.target instanceof Element && (
      ev.target.matches("input,textarea,select,[contenteditable=true]") ||
      ev.target.closest("[contenteditable=true]")
    );
    if (ev.metaKey || ev.ctrlKey) {
      if (ev.key === "k" && !typing) { ev.preventDefault(); addRandomNote(); }
      if (ev.key === "\\") {
        ev.preventDefault();
        pinned = !pinned;
        if (pinned) setOpen(true);
        else if (!nav.classList.contains("hover-open") && !nav.contains(document.activeElement)) setOpen(false);
      }
      if (ev.key === "c" && !typing) {
        ev.preventDefault();
        setConnectMode(!connectMode);
        if (connectMode) showToast("click two notes to connect");
      }
    }
    if (ev.key === "Escape") {
      setDrawActive(false);
      setConnectMode(false);
      setCustomiseOpen(false, true);

      // Escape always dismisses the tools pill, including its pinned state.
      if (nav.contains(document.activeElement)) document.activeElement.blur();
      pinned = false;
      nav.classList.remove("hover-open");
      toolsPointerInside = false;
      setOpen(false);
    }
  });

  let connectionRenderFrame = 0;
  function scheduleRenderConnections() {
    if (connectionRenderFrame) return;
    connectionRenderFrame = requestAnimationFrame(() => {
      connectionRenderFrame = 0;
      renderConnections();
    });
  }
  window.addEventListener("scroll", scheduleRenderConnections, { passive: true });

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
      const x1 = fr.left + fr.width / 2;
      const y1 = fr.top + fr.height / 2;
      const x2 = tr.left + tr.width / 2;
      const y2 = tr.top + tr.height / 2;
      const dx = (x2 - x1) * 0.45;

      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("class", "connection-line");
      path.setAttribute("d", `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);
      svg.appendChild(path);

      [{ cx: x1, cy: y1 }, { cx: x2, cy: y2 }].forEach((pt) => {
        const dotEl = document.createElementNS(svgNS, "circle");
        dotEl.setAttribute("class", "connection-dot");
        dotEl.setAttribute("cx", String(pt.cx));
        dotEl.setAttribute("cy", String(pt.cy));
        dotEl.setAttribute("r", "2.5");
        svg.appendChild(dotEl);
      });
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
      const loadedIds = new Set();
      payload.notes.forEach((n) => {
        if (!n || typeof n.text !== "string") return;
        if (!Number.isFinite(n.x) || !Number.isFinite(n.y)) return;
        const id = typeof n.id === "string" && n.id.length <= 128 ? n.id : null;
        if (id && loadedIds.has(id)) return;
        if (id) loadedIds.add(id);
        const x = Math.max(16, Math.min(n.x, Math.max(16, window.innerWidth - 178)));
        const y = Math.max(16, n.y);
        const tone = tones.includes(n.tone) ? n.tone : randomTone();
        createNote(n.text, tone, x, y, id || undefined);
      });

      const validIds = new Set(notes.map((note) => note.id));
      const seenConnections = new Set();
      connections = Array.isArray(payload.connections)
        ? payload.connections.filter((connection) => {
            if (!connection || typeof connection.from !== "string" || typeof connection.to !== "string") return false;
            if (connection.from === connection.to || !validIds.has(connection.from) || !validIds.has(connection.to)) return false;
            const key = [connection.from, connection.to].sort().join("|");
            if (seenConnections.has(key)) return false;
            seenConnections.add(key);
            return true;
          })
        : [];
      renderConnections();
      save();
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

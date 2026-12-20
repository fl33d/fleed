(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* Reduced-motion: disable smooth scroll and reveal animation globally. */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) document.documentElement.classList.add('t3-reduced-motion');
  reduced.addEventListener('change', (event) => {
    document.documentElement.classList.toggle('t3-reduced-motion', event.matches);
  });

  const projects = [
    { id: "folio", name: "fleed", image: "/previews/gallery/folio-live-editor.webp", href: "https://folio.fleed.app", action: "open fleed" },
    { id: "studeed", name: "studeed", image: "/previews/gallery/studeed-subjects-wide.webp", href: "https://study.fleed.app", action: "open studeed" },
    { id: "pergus", name: "pergus", image: "/previews/gallery/pergus-overview-wide.webp", href: "https://github.com/fl33d/pergus", action: "read source" }
  ];

  // The screenshot viewer presents the real captures without fabricated app chrome.
  const viewer = $("#preview-viewer");
  const viewerImage = $("#viewer-image");
  const viewerTitle = $("#viewer-title");
  const viewerCount = $("#viewer-count");
  const viewerLink = $("#viewer-link");
  let viewerIndex = 0;

  function renderViewer(index) {
    viewerIndex = (index + projects.length) % projects.length;
    const project = projects[viewerIndex];
    viewerImage.src = project.image;
    viewerImage.alt = project.name + " interface";
    viewerTitle.textContent = project.name;
    viewerCount.textContent = String(viewerIndex + 1).padStart(2, "0") + " / " + String(projects.length).padStart(2, "0");
    viewerLink.href = project.href;
    viewerLink.textContent = project.action + " ↗";
  }
  function openViewer(index) {
    renderViewer(index);
    if (!viewer.open) viewer.showModal();
  }
  $$("[data-viewer]").forEach((button) => {
    button.addEventListener("click", () => openViewer(Number(button.dataset.viewer)));
  });
  $("#viewer-close").addEventListener("click", () => viewer.close());
  $("#viewer-prev").addEventListener("click", () => renderViewer(viewerIndex - 1));
  $("#viewer-next").addEventListener("click", () => renderViewer(viewerIndex + 1));
  viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
  document.addEventListener("keydown", (event) => {
    if (!viewer.open) return;
    if (event.key === "ArrowRight") renderViewer(viewerIndex + 1);
    if (event.key === "ArrowLeft") renderViewer(viewerIndex - 1);
  });

  // Search is an index into the real project sections, not a second catalogue.
  const searchDialog = $("#search-dialog");
  const searchInput = $("#search-input");
  const searchList = $("#search-list");
  let searchIndex = 0;
  function drawSearch(query) {
    const term = query.trim().toLowerCase();
    const matches = projects.filter((project) => {
      const node = $("#" + project.id);
      return !term || (node.dataset.search + " " + project.name).toLowerCase().includes(term);
    });
    searchIndex = 0;
    searchList.innerHTML = matches.length
      ? matches.map((project, index) =>
        '<button class="search-result' + (index === 0 ? ' is-active' : '') + '" type="button" data-search-target="' + project.id + '"><span>' + project.name + '</span><span>↗</span></button>'
      ).join("")
      : '<div class="search-empty">no matching projects.</div>';
    $$("[data-search-target]", searchList).forEach((button) => {
      button.addEventListener("click", () => {
        const target = $("#" + button.dataset.searchTarget);
        searchDialog.close();
        target.scrollIntoView({ behavior: document.documentElement.classList.contains('t3-reduced-motion') ? 'auto' : 'smooth', block: "start" });
      });
    });
  }
  function openSearch() {
    searchInput.value = "";
    drawSearch("");
    if (!searchDialog.open) searchDialog.showModal();
    searchInput.focus();
  }
  $("#search-open").addEventListener("click", openSearch);
  searchInput.addEventListener("input", () => drawSearch(searchInput.value));
  searchInput.addEventListener("keydown", (event) => {
    const items = $$("[data-search-target]", searchList);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!items.length) return;
      searchIndex = (searchIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((item, index) => item.classList.toggle("is-active", index === searchIndex));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      items[searchIndex]?.click();
    }
  });
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = target instanceof Element && (target.matches("input,textarea,select,[contenteditable=true]") || target.closest("[contenteditable=true]"));
    if (!typing && !searchDialog.open && ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" || event.key === "/")) {
      event.preventDefault();
      openSearch();
    }
  });

  /* ==========================================================================
     Hero transform panel — drag to reveal before/after (instant payoff).
     Keyboard: ArrowLeft/Right adjust, Home/End jump, Enter/space announce.
     ========================================================================== */
  (() => {
    const panel = $("#hero-transform");
    const handle = $("#hero-handle");
    const before = panel.querySelector(".transform-before");
    const after = panel.querySelector(".transform-after");
    let pct = 50;
    function setPct(value) {
      pct = Math.max(0, Math.min(100, value));
      handle.style.left = pct + "%";
      handle.setAttribute("aria-valuenow", String(pct));
      before.style.clipPath = "inset(0 " + String(100 - pct) + "% 0 0)";
      after.style.clipPath = "inset(0 " + String(pct) + "% 0 0)";
    }
    let dragging = false;
    handle.addEventListener("pointerdown", (event) => {
      dragging = true;
      panel.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    window.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const rect = panel.getBoundingClientRect();
      const x = event.clientX - rect.left;
      setPct((x / rect.width) * 100);
    });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointercancel", () => { dragging = false; });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); setPct(pct - 5); }
      if (event.key === "ArrowRight") { event.preventDefault(); setPct(pct + 5); }
      if (event.key === "Home") { event.preventDefault(); setPct(0); }
      if (event.key === "End") { event.preventDefault(); setPct(100); }
    });
    setPct(50);
  })();

  /* ==========================================================================
     Project lens toggles — before/after views on each project visual.
     Click or keyboard (Enter/Space) to switch lens.
     ========================================================================== */
  (() => {
    const lensGroups = document.querySelectorAll(".project-lensed");
    lensGroups.forEach((group) => {
      const beforeBtn = group.querySelector('.lens-btn-active');
      const afterBtn = group.querySelector('.lens-btn:not(.lens-btn-active)');
      const beforeLens = group.querySelector(".lens-before");
      const afterLens = group.querySelector(".lens-after");
      function setLens(active) {
        if (active === "before") {
          beforeLens.style.clipPath = "inset(0 50% 0 0)";
          afterLens.style.clipPath = "inset(0 0 0 50%)";
          beforeBtn.classList.add("lens-btn-active");
          afterBtn.classList.remove("lens-btn-active");
          beforeBtn.setAttribute("aria-pressed", "true");
          afterBtn.setAttribute("aria-pressed", "false");
        } else {
          beforeLens.style.clipPath = "inset(0 0 0 50%)";
          afterLens.style.clipPath = "inset(0 50% 0 0)";
          beforeBtn.classList.remove("lens-btn-active");
          afterBtn.classList.add("lens-btn-active");
          beforeBtn.setAttribute("aria-pressed", "false");
          afterBtn.setAttribute("aria-pressed", "true");
        }
      }
      beforeBtn.addEventListener("click", (event) => { event.stopPropagation(); setLens("before"); });
      afterBtn.addEventListener("click", (event) => { event.stopPropagation(); setLens("after"); });
      [beforeBtn, afterBtn].forEach((btn) => {
        btn.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            const target = event.currentTarget === beforeBtn ? "before" : "after";
            setLens(target);
          }
        });
      });
    });
  })();

  /* Keyboard support for project visuals (Enter/Space opens viewer). */
  $$(".project-visual[role=button]").forEach((visual) => {
    visual.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        visual.click();
      }
    });
  });

  // Product navigation links update their active underline as sections enter view.
  const navLinks = $$(".main-nav a[href^='#']");
  const sections = ["projects", "technologies"].map((id) => $("#" + id));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle("is-active", link.hash === "#" + entry.target.id));
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => observer.observe(section));
    const clearNavAtTop = () => {
      const first = sections[0];
      if (first && window.scrollY + window.innerHeight * 0.35 < first.offsetTop) {
        navLinks.forEach((link) => link.classList.remove("is-active"));
      }
    };
    window.addEventListener("scroll", clearNavAtTop, { passive: true });
    clearNavAtTop();
  }

  /* ==========================================================================
     Idea board — integrated rail on the main page, not a hidden dialog.
     Toggle: footer button, rail toggle, ⌘\\ shortcut.
     ========================================================================== */
  const rail = $("#idea-rail");
  const railToggle = $("#idea-rail-toggle");
  const board = $("#idea-board");
  const boardSurface = $("#board-surface");
  const boardWorld = $("#board-world");
  const inkCanvas = $("#board-ink");
  const inkContext = inkCanvas.getContext("2d");
  const boardHint = $("#board-hint");
  const boardAdd = $("#board-add");
  const boardDraw = $("#board-draw");
  const boardErase = $("#board-erase");
  const boardClose = $("#board-close");
  const boardFilters = $("#board-filters");
  const boardConnections = $("#board-connections");
  const boardStorageKey = "fleed-idea-board-v2";
  const tones = ["butter", "blue", "rose", "mint"];
  const seedIdeas = [
    { text: "Build a Claude Code agent that reviews pull requests before merge", tone: "butter", x: 40, y: 90 },
    { text: "MCP server that connects your local files to any AI assistant", tone: "blue", x: 150, y: 110 },
    { text: "Turn a transcript into an instant before/after demo reel", tone: "rose", x: 60, y: 200 },
    { text: "Multi-model council: plan with one model, build with another, review with a third", tone: "mint", x: 170, y: 180 },
    { text: "Zero-spend AI stack: free models, local tools, no credit card", tone: "butter", x: 30, y: 290 },
    { text: "Instant remix: take any project preview and reskin it in one click", tone: "blue", x: 140, y: 270 },
    { text: "Before/after slider shows real transformation, not polished marketing", tone: "rose", x: 200, y: 330 },
    { text: "Idea board with tactile connections — drag to relate, remix to apply", tone: "mint", x: 80, y: 380 },
  ];
  let boardLoaded = false;
  let notes = [];
  let strokes = [];
  let connections = [];
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let drawing = false;
  let activeStroke = null;
  let panStart = null;
  let noteDrag = null;
  let boardReturnFocus = null;
  let railOpen = false;

  function worldPoint(clientX, clientY) {
    return { x: (clientX - panX) / zoom, y: (clientY - panY) / zoom };
  }

  function applyBoardView() {
    boardWorld.style.transform = "translate3d(" + panX + "px," + panY + "px,0) scale(" + zoom + ")";
    boardSurface.style.setProperty("--grid-size", (20 * zoom) + "px");
    boardSurface.style.setProperty("--pan-x", panX + "px");
    boardSurface.style.setProperty("--pan-y", panY + "px");
    boardSurface.style.setProperty("--zoom", zoom);
    drawInk();
  }

  function resizeInkCanvas() {
    if (!inkCanvas || !inkContext) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    inkCanvas.width = Math.round(window.innerWidth * ratio);
    inkCanvas.height = Math.round(window.innerHeight * ratio);
    inkCanvas.style.width = window.innerWidth + "px";
    inkCanvas.style.height = window.innerHeight + "px";
    drawInk();
  }

  function drawInk() {
    if (!inkContext || !inkCanvas.width || !inkCanvas.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    inkContext.setTransform(1, 0, 0, 1, 0, 0);
    inkContext.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
    inkContext.setTransform(ratio * zoom, 0, 0, ratio * zoom, ratio * panX, ratio * panY);
    inkContext.lineCap = "round";
    inkContext.lineJoin = "round";
    inkContext.strokeStyle = "rgba(89, 108, 190, .72)";
    inkContext.lineWidth = 2.2 / zoom;
    strokes.forEach((stroke) => {
      if (!stroke.points || stroke.points.length < 2) return;
      inkContext.beginPath();
      inkContext.moveTo(stroke.points[0].x, stroke.points[0].y);
      stroke.points.slice(1).forEach((point) => inkContext.lineTo(point.x, point.y));
      inkContext.stroke();
    });
    if (activeStroke && activeStroke.points.length > 1) {
      inkContext.beginPath();
      inkContext.moveTo(activeStroke.points[0].x, activeStroke.points[0].y);
      activeStroke.points.slice(1).forEach((point) => inkContext.lineTo(point.x, point.y));
      inkContext.stroke();
    }
  }

  function drawConnection(fromId, toId) {
    const from = notes.find((n) => n.id === fromId);
    const to = notes.find((n) => n.id === toId);
    if (!from || !to || fromId === toId) return;
    if (connections.some((c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId))) return;
    connections.push({ from: fromId, to: toId });
    renderConnections();
    saveBoard();
  }

  function renderConnections() {
    if (!boardConnections) return;
    boardConnections.innerHTML = "";
    connections.forEach((conn) => {
      const from = notes.find((n) => n.id === conn.from);
      const to = notes.find((n) => n.id === conn.to);
      if (!from || !to) return;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("class", "connection-line");
      line.setAttribute("x1", String(from.x + 108));
      line.setAttribute("y1", String(from.y + 75));
      line.setAttribute("x2", String(to.x + 108));
      line.setAttribute("y2", String(to.y + 75));
      boardConnections.appendChild(line);
    });
  }

  function saveBoard() {
    try {
      const data = {
        notes: notes.map((note) => ({
          id: note.id,
          x: note.x,
          y: note.y,
          tone: note.tone,
          text: note.body.textContent || ""
        })),
        strokes: strokes,
        connections: connections
      };
      localStorage.setItem(boardStorageKey, JSON.stringify(data));
    } catch (error) {
      console.warn("fleed board could not be saved in this browser.", error);
    }
  }

  function updateBoardHint() {
    boardHint.hidden = notes.length > 0 || strokes.length > 0;
  }

  function addNote(x, y, text = "", tone = tones[notes.length % tones.length]) {
    const id = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "note-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    const note = document.createElement("article");
    note.className = "idea-note";
    note.dataset.tone = tones.includes(tone) ? tone : tones[0];
    note.dataset.noteId = id;
    note.style.left = x + "px";
    note.style.top = y + "px";
    note.style.setProperty("--note-angle", (((notes.length % 5) - 2) * 0.55) + "deg");
    note.setAttribute("aria-label", "idea note");

    const top = document.createElement("div");
    top.className = "note-top";
    const grip = document.createElement("div");
    grip.className = "note-grip";
    grip.setAttribute("aria-label", "drag note");
    grip.setAttribute("role", "button");
    grip.tabIndex = 0;
    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement("span");
      grip.append(dot);
    }
    const remove = document.createElement("button");
    remove.className = "note-remove";
    remove.type = "button";
    remove.setAttribute("aria-label", "delete note");
    remove.textContent = "×";
    const remix = document.createElement("button");
    remix.className = "note-remix";
    remix.type = "button";
    remix.setAttribute("aria-label", "remix this idea");
    remix.textContent = "↻";
    top.append(grip, remix, remove);

    const body = document.createElement("div");
    body.className = "note-body";
    body.contentEditable = "true";
    body.setAttribute("role", "textbox");
    body.setAttribute("aria-multiline", "true");
    body.setAttribute("aria-label", "idea");
    body.dataset.placeholder = "a thought…";
    body.spellcheck = true;
    body.textContent = text;

    note.append(top, body);
    boardWorld.append(note);

    const record = { id, node: note, body, x, y, tone: note.dataset.tone };
    notes.push(record);

    body.addEventListener("input", saveBoard);
    remove.addEventListener("click", () => {
      notes = notes.filter((item) => item.id !== id);
      note.remove();
      saveBoard();
      updateBoardHint();
    });
    remix.addEventListener("click", () => {
      const text = body.textContent || "";
      const offset = notes.length % 6;
      const rect = boardSurface.getBoundingClientRect();
      const point = worldPoint(rect.width / 2 + offset * 40, rect.height / 2 + offset * 30);
      addNote(point.x - 108, point.y - 78, "remix: " + text, tone);
      drawConnection(id, notes[notes.length - 1].id);
    });
    grip.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        body.focus();
      }
    });

    updateBoardHint();
    saveBoard();
    if (!text) requestAnimationFrame(() => body.focus());
    return record;
  }

  function loadBoard() {
    if (boardLoaded) return;
    boardLoaded = true;
    try {
      const saved = JSON.parse(localStorage.getItem(boardStorageKey) || "{}");
      if (Array.isArray(saved.notes)) {
        saved.notes.forEach((item) => {
          if (!item || !Number.isFinite(item.x) || !Number.isFinite(item.y)) return;
          addNote(item.x, item.y, typeof item.text === "string" ? item.text : "", item.tone);
        });
      }
      if (Array.isArray(saved.strokes)) {
        strokes = saved.strokes
          .filter((stroke) => stroke && Array.isArray(stroke.points))
          .map((stroke) => ({
            points: stroke.points
              .filter((point) => point && Number.isFinite(point.x) && Number.isFinite(point.y))
              .slice(0, 5000)
          }))
          .filter((stroke) => stroke.points.length > 1)
          .slice(0, 100);
      }
      if (Array.isArray(saved.connections)) {
        connections = saved.connections.filter((c) => c && c.from && c.to);
      }
    } catch (error) {
      console.warn("fleed board data could not be read.", error);
    }
    updateBoardHint();
    applyBoardView();
    // Pre-seed transcript-derived ideas when board is empty
    if (notes.length === 0 && strokes.length === 0) {
      seedIdeas.forEach((seed) => {
        addNote(seed.x, seed.y, seed.text, seed.tone);
      });
      // Connect related ideas
      drawConnection(notes[0].id, notes[3].id);
      drawConnection(notes[1].id, notes[4].id);
      drawConnection(notes[2].id, notes[5].id);
      drawConnection(notes[6].id, notes[7].id);
    }
    saveBoard();
  }

  function openBoard() {
    if (railOpen) return;
    const ae = document.activeElement;
    boardReturnFocus = (ae instanceof HTMLElement && ae !== document.body) ? ae : null;
    railOpen = true;
    rail.classList.add("open");
    railToggle.setAttribute("aria-pressed", "true");
    loadBoard();
    resizeInkCanvas();
    // Defer focus so the browser's default click focus on the invoker
    // doesn't override it after the click handler returns.
    setTimeout(() => boardClose.focus(), 0);
  }

  function closeBoard() {
    railOpen = false;
    rail.classList.remove("open");
    railToggle.setAttribute("aria-pressed", "false");
    drawing = false;
    activeStroke = null;
    panStart = null;
    noteDrag = null;
    boardReturnFocus = null;
  }

  // Toggle via rail toggle button
  railToggle.addEventListener("click", () => {
    if (railOpen) closeBoard(); else openBoard();
  });

  // Toggle via footer button
  $("#idea-wall-open").addEventListener("click", (event) => {
    event.preventDefault();
    if (railOpen) closeBoard(); else openBoard();
  });

  // Close via board close button
  boardClose.addEventListener("click", closeBoard);

  // Escape closes the board
  document.addEventListener("keydown", (event) => {
    if (railOpen && event.key === "Escape") {
      event.preventDefault();
      closeBoard();
    }
  });

  // ⌘\ toggles the board
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = target instanceof Element && (
      target.matches("input,textarea,select,[contenteditable=true]") ||
      target.closest("[contenteditable=true]")
    );
    if (!typing && event.metaKey && event.key === "\\") {
      event.preventDefault();
      if (railOpen) closeBoard(); else openBoard();
    }
  });

  // Board tools
  boardAdd.addEventListener("click", () => {
    const offset = notes.length % 6;
    const rect = boardSurface.getBoundingClientRect();
    const point = worldPoint(rect.width / 2, rect.height / 2);
    addNote(point.x - 108 + offset * 25, point.y - 78 + offset * 19);
  });
  boardDraw.addEventListener("click", () => {
    drawing = !drawing;
    boardDraw.setAttribute("aria-pressed", String(drawing));
    boardSurface.classList.toggle("is-drawing", drawing);
  });
  boardErase.addEventListener("click", () => {
    strokes = [];
    drawInk();
    saveBoard();
    updateBoardHint();
  });

  // Board filters — tactile theme filtering
  const filterChips = $$(".filter-chip");
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => {
        c.classList.toggle("filter-chip-active", c === chip);
        c.setAttribute("aria-pressed", String(c === chip));
      });
      const filter = chip.dataset.filter;
      notes.forEach((note) => {
        const tone = note.tone;
        const match = filter === "all" ||
          (filter === "ai" && ["butter", "blue"].includes(tone)) ||
          (filter === "workflow" && ["rose", "mint"].includes(tone)) ||
          (filter === "design" && ["mint", "blue"].includes(tone));
        note.node.style.display = match ? "" : "none";
      });
      renderConnections();
    });
  });

  boardSurface.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const grip = event.target.closest(".note-grip");
    if (grip) {
      const noteNode = grip.closest(".idea-note");
      const record = notes.find((item) => item.id === noteNode.dataset.noteId);
      if (!record) return;
      const point = worldPoint(event.clientX, event.clientY);
      noteDrag = { record, offsetX: point.x - record.x, offsetY: point.y - record.y };
      boardSurface.setPointerCapture(event.pointerId);
      event.preventDefault();
      return;
    }
    if (event.target.closest(".idea-note")) return;

    boardSurface.setPointerCapture(event.pointerId);
    if (drawing) {
      activeStroke = { points: [worldPoint(event.clientX, event.clientY)] };
      return;
    }
    panStart = { pointerX: event.clientX, pointerY: event.clientY, panX, panY };
  });

  boardSurface.addEventListener("pointermove", (event) => {
    if (noteDrag) {
      const point = worldPoint(event.clientX, event.clientY);
      noteDrag.record.x = point.x - noteDrag.offsetX;
      noteDrag.record.y = point.y - noteDrag.offsetY;
      noteDrag.record.node.style.left = noteDrag.record.x + "px";
      noteDrag.record.node.style.top = noteDrag.record.y + "px";
      return;
    }
    if (panStart) {
      panX = panStart.panX + event.clientX - panStart.pointerX;
      panY = panStart.panY + event.clientY - panStart.pointerY;
      applyBoardView();
      return;
    }
    if (activeStroke) {
      activeStroke.points.push(worldPoint(event.clientX, event.clientY));
      drawInk();
    }
  });

  function finishBoardPointer() {
    if (noteDrag || panStart) saveBoard();
    if (activeStroke) {
      if (activeStroke.points.length > 1) strokes.push(activeStroke);
      activeStroke = null;
      saveBoard();
      updateBoardHint();
      drawInk();
    }
    noteDrag = null;
    panStart = null;
  }
  boardSurface.addEventListener("pointerup", finishBoardPointer);
  boardSurface.addEventListener("pointercancel", finishBoardPointer);
  boardSurface.addEventListener("dblclick", (event) => {
    if (event.target.closest(".idea-note") || drawing) return;
    const point = worldPoint(event.clientX, event.clientY);
    addNote(point.x - 108, point.y - 78);
  });
  boardSurface.addEventListener("wheel", (event) => {
    event.preventDefault();
    const oldZoom = zoom;
    const factor = Math.exp(-event.deltaY * 0.0012);
    zoom = Math.max(0.38, Math.min(2.4, zoom * factor));
    const worldX = (event.clientX - panX) / oldZoom;
    const worldY = (event.clientY - panY) / oldZoom;
    panX = event.clientX - worldX * zoom;
    panY = event.clientY - worldY * zoom;
    applyBoardView();
  }, { passive: false });

  window.addEventListener("resize", () => {
    if (railOpen) resizeInkCanvas();
  });

  /* ==========================================================================
     Scroll reveal: one-shot, interruptible-safe, reduced-motion aware.
     ========================================================================== */
  (() => {
    const els = [...document.querySelectorAll('.project, .technology-row, .section-head')];
    if (!els.length) return;
    els.forEach(el => el.classList.add('reveal-init'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-inview'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  })();

  /* Draft 2: subtle pointer tilt on project windows (fine pointers only). */
  (() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;
    document.querySelectorAll(".project-visual").forEach((card) => {
      let raf = null;
      card.addEventListener("pointermove", (event) => {
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = null;
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.transform =
            "perspective(1100px) translateY(-4px) rotateX(" + (-y * 2.2).toFixed(2) +
            "deg) rotateY(" + (x * 2.6).toFixed(2) + "deg)";
        });
      });
      card.addEventListener("pointerleave", () => {
        if (raf) window.cancelAnimationFrame(raf);
        raf = null;
        card.style.transform = "";
      });
    });
  })();
})();

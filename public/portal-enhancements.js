(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const projects = [
    {
      id: "folio",
      name: "Fleedfolio",
      kind: "Portfolio builder",
      href: "https://folio.fleed.app",
      action: "Open Fleedfolio",
      art: ["folio-orbit","folio-sheet folio-sheet-back","folio-sheet folio-sheet-mid","folio-sheet folio-sheet-front","folio-disc","folio-cut","folio-thread"]
    },
    {
      id: "studeed",
      name: "studeed",
      kind: "Learning platform",
      href: "https://study.fleed.app",
      action: "Open studeed",
      art: ["study-tile study-tile-one","study-tile study-tile-two","study-tile study-tile-three","study-arc","study-dot study-dot-one","study-dot study-dot-two","study-ring"]
    },
    {
      id: "code",
      name: "Code",
      kind: "AI development environment · in development",
      href: "https://github.com/fl33d/fleedai",
      action: "View source",
      art: ["code-pane code-pane-back","code-pane code-pane-mid","code-pane code-pane-front","code-wave code-wave-one","code-wave code-wave-two","code-node code-node-one","code-node code-node-two"]
    }
  ];

  const stage = $("#product-stage");
  const stageVisual = $("#stage-visual");
  const stageTitle = $("#stage-title");
  const stageKind = $("#stage-kind");
  const stageLaunch = $("#stage-launch");
  const stageLaunchLabel = $("#stage-launch-label");
  const dock = $(".project-dock");
  const dockItems = $$(".dock-item[data-project]");
  let activeProject = "folio";

  function makeArtwork(project) {
    const artwork = document.createElement("div");
    artwork.className = "artwork art-" + project.id;
    artwork.setAttribute("aria-hidden", "true");

    project.art.forEach((classNames) => {
      const shape = document.createElement("i");
      shape.className = classNames;
      artwork.append(shape);
    });
    return artwork;
  }

  function updateProject(id, animate = true) {
    const project = projects.find((item) => item.id === id);
    if (!project || activeProject === id) return;

    activeProject = id;
    stage.dataset.project = id;
    stageVisual.dataset.art = id;
    stage.setAttribute("aria-label", "Selected project: " + project.name);
    stageTitle.textContent = project.name;
    stageKind.textContent = project.kind;
    stageLaunch.href = project.href;
    stageLaunchLabel.textContent = project.action;
    stageVisual.replaceChildren(makeArtwork(project));

    dock.dataset.active = id;
    dockItems.forEach((item) => {
      const active = item.dataset.project === id;
      item.setAttribute("aria-current", active ? "page" : "false");
    });

    if (animate && !reducedMotion.matches) {
      stageTitle.classList.remove("title-enter");
      void stageTitle.offsetWidth;
      stageTitle.classList.add("title-enter");
    }
  }

  dockItems.forEach((item, index) => {
    item.addEventListener("click", () => updateProject(item.dataset.project));
    item.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % dockItems.length;
      if (event.key === "ArrowLeft") next = (index - 1 + dockItems.length) % dockItems.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = dockItems.length - 1;
      dockItems[next].focus();
      updateProject(dockItems[next].dataset.project);
    });
  });

  dock.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    dockItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const proximity = Math.max(0, 1 - Math.abs(event.clientX - center) / 112);
      item.style.setProperty("--dock-near", proximity.toFixed(3));
    });
  });
  dock.addEventListener("pointerleave", () => {
    dockItems.forEach((item) => item.style.setProperty("--dock-near", "0"));
  });

  stageVisual.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = stageVisual.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2));
    const artwork = $(".artwork", stageVisual);
    if (!artwork) return;
    artwork.style.setProperty("--px", x.toFixed(2));
    artwork.style.setProperty("--py", y.toFixed(2));
  });
  stageVisual.addEventListener("pointerleave", () => {
    const artwork = $(".artwork", stageVisual);
    if (!artwork) return;
    artwork.style.setProperty("--px", "0");
    artwork.style.setProperty("--py", "0");
  });

  /* Click Projects five times to reveal the hidden infinite idea board. */
  /* The board is intentionally hidden: click the Projects title five times. */
  const board = $("#idea-board");
  const boardSurface = $("#board-surface");
  const boardWorld = $("#board-world");
  const inkCanvas = $("#board-ink");
  const inkContext = inkCanvas.getContext("2d");
  const boardHint = $("#board-hint");
  const boardDraw = $("#board-draw");
  const boardStorageKey = "fleed-idea-board-v1";
  const tones = ["butter", "blue", "rose", "mint"];
  let boardLoaded = false;
  let notes = [];
  let strokes = [];
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let drawing = false;
  let activeStroke = null;
  let panStart = null;
  let noteDrag = null;

  function worldPoint(clientX, clientY) {
    return { x: (clientX - panX) / zoom, y: (clientY - panY) / zoom };
  }

  function applyBoardView() {
    boardWorld.style.transform = "translate3d(" + panX + "px," + panY + "px,0) scale(" + zoom + ")";
    boardSurface.style.setProperty("--grid-size", (24 * zoom) + "px");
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
        strokes: strokes
      };
      localStorage.setItem(boardStorageKey, JSON.stringify(data));
    } catch (error) {
      console.warn("Fleed board could not be saved in this browser.", error);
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
    note.setAttribute("aria-label", "Idea note");

    const top = document.createElement("div");
    top.className = "note-top";
    const grip = document.createElement("div");
    grip.className = "note-grip";
    grip.setAttribute("aria-label", "Drag note");
    grip.setAttribute("role", "button");
    grip.tabIndex = 0;
    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement("span");
      grip.append(dot);
    }
    const remove = document.createElement("button");
    remove.className = "note-remove";
    remove.type = "button";
    remove.setAttribute("aria-label", "Delete note");
    remove.textContent = "×";
    top.append(grip, remove);

    const body = document.createElement("div");
    body.className = "note-body";
    body.contentEditable = "true";
    body.setAttribute("role", "textbox");
    body.setAttribute("aria-multiline", "true");
    body.setAttribute("aria-label", "Idea");
    body.dataset.placeholder = "A thought…";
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
    } catch (error) {
      console.warn("Fleed board data could not be read.", error);
    }
    updateBoardHint();
    applyBoardView();
    saveBoard();
  }

  function openBoard() {
    if (!board.hidden) return;
    loadBoard();
    board.hidden = false;
    document.body.style.overflow = "hidden";
    resizeInkCanvas();
  }

  function closeBoard() {
    board.hidden = true;
    document.body.style.overflow = "";
    drawing = false;
    activeStroke = null;
    panStart = null;
    noteDrag = null;
  }

  function addCenteredNote() {
    const offset = notes.length % 6;
    const point = worldPoint(window.innerWidth / 2, window.innerHeight / 2);
    addNote(point.x - 112 + offset * 25, point.y - 86 + offset * 19);
  }

  $("#board-add").addEventListener("click", addCenteredNote);
  $("#board-close").addEventListener("click", closeBoard);
  boardDraw.addEventListener("click", () => {
    drawing = !drawing;
    boardDraw.setAttribute("aria-pressed", String(drawing));
    boardSurface.classList.toggle("is-drawing", drawing);
  });
  $("#board-erase").addEventListener("click", () => {
    strokes = [];
    drawInk();
    saveBoard();
    updateBoardHint();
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
    addNote(point.x - 112, point.y - 86);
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
    if (!board.hidden) resizeInkCanvas();
  });

  const title = $("#projects-title");
  let secretClicks = 0;
  let secretTimer = null;
  title.addEventListener("click", () => {
    secretClicks += 1;
    window.clearTimeout(secretTimer);
    if (secretClicks >= 5) {
      secretClicks = 0;
      openBoard();
      return;
    }
    secretTimer = window.setTimeout(() => { secretClicks = 0; }, 2400);
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = target instanceof Element && (
      target.matches("input,textarea,select,[contenteditable=true]") ||
      target.closest("[contenteditable=true]")
    );
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "b" && !typing) {
      event.preventDefault();
      if (board.hidden) openBoard();
      else closeBoard();
      return;
    }
    if (!board.hidden && event.key === "Escape") {
      event.preventDefault();
      closeBoard();
    }
  });
})();
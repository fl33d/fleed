(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const projects = [
    { id: "folio", name: "fleed", href: "https://folio.fleed.app", action: "open fleed" },
    { id: "studeed", name: "studeed", href: "https://study.fleed.app", action: "open studeed" },
    { id: "code", name: "code", href: "https://github.com/fl33d/fleedai", action: "view source" }
  ];

  const ecosystem = $("#ecosystem");
  const productName = $("#product-name");
  const productOpen = $("#product-open");
  const productOpenLabel = $("#product-open-label");
  const dock = $(".project-dock");
  const dockItems = $$(".dock-item[data-project]");
  const previews = $$(".preview-window[data-project]");
  const previewField = $("#preview-field");
  const previewArrows = $$(".preview-arrow[data-step]");
  let activeIndex = 0;
  let transitionTimer = 0;

  function applyProject(index, options = {}) {
    const nextIndex = (index + projects.length) % projects.length;
    if (nextIndex === activeIndex && !options.force) return;
    activeIndex = nextIndex;
    const project = projects[activeIndex];

    ecosystem.dataset.active = project.id;
    productName.classList.remove("name-enter");
    productName.classList.add("is-changing");
    window.clearTimeout(transitionTimer);

    transitionTimer = window.setTimeout(() => {
      productName.textContent = project.name;
      productName.classList.remove("is-changing");
      if (!reducedMotion.matches) {
        void productName.offsetWidth;
        productName.classList.add("name-enter");
      }
    }, reducedMotion.matches ? 0 : 115);

    productOpen.href = project.href;
    productOpenLabel.textContent = project.action;
    dock.dataset.active = project.id;

    dockItems.forEach((button, buttonIndex) => {
      const selected = buttonIndex === activeIndex;
      button.setAttribute("aria-current", selected ? "page" : "false");
    });

    previews.forEach((preview) => {
      const id = preview.dataset.project;
      const position = id === project.id
        ? "active"
        : id === projects[(activeIndex + 1) % projects.length].id
          ? "next"
          : "previous";
      preview.dataset.position = position;
      preview.inert = position !== "active";
      preview.setAttribute("aria-hidden", position === "active" ? "false" : "true");
    });

    previewField.dataset.direction = options.direction || (nextIndex > (nextIndex + 1) % projects.length ? "backward" : "forward");
    previewField.style.setProperty("--pointer-x", "0");
    previewField.style.setProperty("--pointer-y", "0");
    previewField.style.setProperty("--tilt-x", "0deg");
    previewField.style.setProperty("--tilt-y", "0deg");
    window.setTimeout(() => productName.classList.remove("name-enter"), 650);
  }

  function moveProject(step) {
    applyProject(activeIndex + step, { direction: step > 0 ? "forward" : "backward" });
  }

  dockItems.forEach((button, index) => {
    button.addEventListener("click", () => applyProject(index, { direction: index > activeIndex ? "forward" : "backward" }));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % dockItems.length;
      if (event.key === "ArrowLeft") next = (index - 1 + dockItems.length) % dockItems.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = dockItems.length - 1;
      dockItems[next].focus();
      applyProject(next, { direction: next >= index ? "forward" : "backward" });
    });
  });

  previewArrows.forEach((button) => {
    button.addEventListener("click", () => moveProject(Number(button.dataset.step)));
  });

  dock.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    dockItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const proximity = Math.max(0, 1 - Math.abs(event.clientX - center) / 108);
      item.style.setProperty("--dock-near", proximity.toFixed(3));
    });
  });
  dock.addEventListener("pointerleave", () => dockItems.forEach((item) => item.style.setProperty("--dock-near", "0")));

  let pointerStart = null;
  previewField.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || event.target.closest("button,a")) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  previewField.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) moveProject(dx < 0 ? 1 : -1);
  });
  previewField.addEventListener("pointercancel", () => { pointerStart = null; });

  previewField.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    const rect = previewField.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2));
    previewField.style.setProperty("--pointer-x", x.toFixed(3));
    previewField.style.setProperty("--pointer-y", y.toFixed(3));
    previewField.style.setProperty("--tilt-x", (x * 1.15).toFixed(2) + "deg");
    previewField.style.setProperty("--tilt-y", (y * -0.8).toFixed(2) + "deg");
  });
  previewField.addEventListener("pointerleave", () => {
    previewField.style.setProperty("--pointer-x", "0");
    previewField.style.setProperty("--pointer-y", "0");
    previewField.style.setProperty("--tilt-x", "0deg");
    previewField.style.setProperty("--tilt-y", "0deg");
  });

  /* fleed preview: page navigation and a reversible style mode. */
  const folioApp = $("#folio-app");
  const folioSite = $("#folio-site");
  const folioTypeToggle = $("#folio-type-toggle");
  const folioTypeLabel = $("#folio-type-label");
  const folioPaletteButtons = $$(".colour-swatch");
  const folioLayoutButtons = $$(".layout-option");
  const folioHeadline = $("#folio-headline");
  const folioDescription = $("#folio-description");
  const folioBreadcrumb = $("#folio-breadcrumb");
  const folioInspectorHeading = $("#folio-inspector-heading");
  const folioPages = $$(".folio-page");
  const folioModes = $$(".mock-tab[data-folio-mode]");
  const folioContent = {
    home: { title: "make room\nfor what’s next.", description: "thoughtful digital things, made with care." },
    work: { title: "work worth\nlooking at.", description: "a selection of ideas brought into the world." },
    about: { title: "a little\nabout me.", description: "curious by nature. making things along the way." }
  };
  folioPages.forEach((button) => {
    button.addEventListener("click", () => {
      const page = button.dataset.folioPage;
      const content = folioContent[page];
      if (!content) return;
      folioPages.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-current", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      folioHeadline.textContent = content.title;
      folioDescription.textContent = content.description;
      folioBreadcrumb.textContent = page + " / desktop";
      folioHeadline.animate?.([{ opacity: .25, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }], {
        duration: reducedMotion.matches ? 1 : 280, easing: "cubic-bezier(.2,.72,.18,1)"
      });
    });
  });
  folioModes.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.folioMode;
      folioApp.dataset.mode = mode;
      folioInspectorHeading.textContent = mode === "style" ? "style settings" : "page settings";
      folioModes.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-current", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    });
  });
  folioTypeToggle.addEventListener("click", () => {
    const sans = folioSite.dataset.type !== "sans";
    folioSite.dataset.type = sans ? "sans" : "serif";
    folioTypeToggle.setAttribute("aria-pressed", String(sans));
    folioTypeLabel.textContent = sans ? "sans" : "serif";
  });
  folioPaletteButtons.forEach((button) => {
    button.addEventListener("click", () => {
      folioApp.dataset.palette = button.dataset.palette;
      folioPaletteButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-current", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    });
  });
  folioLayoutButtons.forEach((button) => {
    button.addEventListener("click", () => {
      folioSite.dataset.layout = button.dataset.layout;
      folioLayoutButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-current", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    });
  });

  /* studeed preview: switch subjects and workspace views. */
  const studyApp = $("#studeed-app");
  const studyMain = $(".study-main");
  const studyQuestionTitle = $("#study-question-title");
  const studyQuestionText = $("#study-question-text");
  const studyQuestionHint = $("#study-question-hint");
  const studyQuestionHintCopy = $("#study-question-hint-copy");
  const studyUnit = $("#study-unit");
  const studySubjects = $$(".subject-chip");
  const studyViews = $$(".study-side-item");
  const studyNext = $("#study-next");
  const studyQuestionCard = $(".study-question");
  const studyQuestions = {
    maths: [
      { unit: "higher · algebra", title: "simplify the expression", text: "3x + 5x − 2", hint: "combine the like terms first", progress: 44 },
      { unit: "higher · number", title: "write 0.375 as a fraction", text: "0.375 = ?", hint: "write it over 1000, then simplify", progress: 58 },
      { unit: "higher · ratio", title: "share £48 in the ratio 5 : 3", text: "5 : 3 = £48", hint: "find the value of one part first", progress: 72 }
    ],
    english: [
      { unit: "language · reading", title: "which phrase sets the scene?", text: "beyond the distant hills", hint: "look for the descriptive detail", progress: 68 },
      { unit: "language · writing", title: "choose a precise verb", text: "the wind ____ through the trees", hint: "think about the sound and movement", progress: 76 },
      { unit: "literature · analysis", title: "what does the contrast suggest?", text: "light against shadow", hint: "look at how the two images differ", progress: 85 }
    ],
    science: [
      { unit: "biology · cells", title: "where does energy release happen?", text: "inside the mitochondria", hint: "think about cellular respiration", progress: 82 },
      { unit: "chemistry · particles", title: "what happens when a solid melts?", text: "solid → liquid", hint: "the particles gain energy and move more freely", progress: 88 },
      { unit: "physics · energy", title: "which store increases as an object rises?", text: "gravitational potential", hint: "think about height above the ground", progress: 94 }
    ]
  };
  let activeStudySubject = "maths";
  let studyQuestionIndex = 0;
  function renderStudyQuestion(animate = true) {
    const question = studyQuestions[activeStudySubject][studyQuestionIndex];
    studyUnit.textContent = question.unit;
    studyQuestionTitle.textContent = question.title;
    studyQuestionText.textContent = question.text;
    studyQuestionHint.setAttribute("aria-expanded", "false");
    studyQuestionHint.textContent = "show hint";
    studyQuestionHintCopy.textContent = question.hint;
    studyQuestionHintCopy.hidden = true;
    $(".question-progress i").style.width = question.progress + "%";
    if (animate && !reducedMotion.matches) {
      studyQuestionCard.animate?.(
        [{ opacity: .55, transform: "translateY(5px) scale(.99)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
        { duration: 360, easing: "cubic-bezier(.18,1,.32,1)" }
      );
    }
  }
  studySubjects.forEach((button) => {
    button.addEventListener("click", () => {
      const subject = button.dataset.subject;
      if (!studyQuestions[subject]) return;
      activeStudySubject = subject;
      studyQuestionIndex = 0;
      studyApp.dataset.subject = subject;
      studySubjects.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-current", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderStudyQuestion();
    });
  });
  studyQuestionHint.addEventListener("click", () => {
    const revealed = studyQuestionHint.getAttribute("aria-expanded") !== "true";
    studyQuestionHint.setAttribute("aria-expanded", String(revealed));
    studyQuestionHint.textContent = revealed ? "hide hint" : "show hint";
    studyQuestionHintCopy.hidden = !revealed;
  });
  studyNext.addEventListener("click", () => {
    studyQuestionIndex = (studyQuestionIndex + 1) % studyQuestions[activeStudySubject].length;
    renderStudyQuestion();
  });
  renderStudyQuestion(false);
  studyViews.forEach((button) => {
    button.addEventListener("click", () => {
      studyViews.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-current", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      studyMain.dataset.view = button.textContent.trim();
      if (button.textContent.trim() === "overview") {
        studyMain.querySelector("h3").textContent = "pick up where\nyou left off.";
      } else if (button.textContent.trim() === "subjects") {
        studyMain.querySelector("h3").textContent = "choose what\nto explore.";
      } else {
        studyMain.querySelector("h3").textContent = "your progress\nis taking shape.";
      }
    });
  });

  /* code preview: change the selected file and toggle the assistant layer. */
  const codeApp = $("#code-app");
  const codeLines = $("#code-lines");
  const codeTabName = $("#code-tab-name");
  const codeAssistantCopy = $("#code-assistant-copy");
  const codeFiles = $$(".code-file");
  const codeSnippets = {
    app: [
      '<span><i>01</i><b>const</b> project = <em>"fleed"</em>;</span>',
      '<span><i>02</i></span>',
      '<span><i>03</i><b>export function</b> <strong>portal</strong>() {</span>',
      '<span><i>04</i>  <b>return</b> (</span>',
      '<span><i>05</i>    &lt;<strong>main</strong> data-page=<em>"portal"</em>&gt;</span>',
      '<span><i>06</i>      &lt;<strong>workspace</strong> /&gt;</span>',
      '<span><i>07</i>    &lt;/<strong>main</strong>&gt;</span>',
      '<span><i>08</i>  );</span>',
      '<span><i>09</i>}</span>'
    ].join(""),
    styles: [
      '<span><i>01</i><b>:root</b> {</span>',
      '<span><i>02</i>  --surface: <em>#f4f2ed</em>;</span>',
      '<span><i>03</i>  --ease: <em>cubic-bezier(.2,.72,.18,1)</em>;</span>',
      '<span><i>04</i>}</span>',
      '<span><i>05</i></span>',
      '<span><i>06</i><strong>.workspace</strong> {</span>',
      '<span><i>07</i>  display: grid;</span>',
      '<span><i>08</i>  gap: 1.5rem;</span>',
      '<span><i>09</i>}</span>'
    ].join(""),
    route: [
      '<span><i>01</i><b>export const</b> route = {</span>',
      '<span><i>02</i>  name: <em>"projects"</em>,</span>',
      '<span><i>03</i>  products: [</span>',
      '<span><i>04</i>    <em>"fleed"</em>,</span>',
      '<span><i>05</i>    <em>"studeed"</em>,</span>',
      '<span><i>06</i>    <em>"code"</em></span>',
      '<span><i>07</i>  ]</span>',
      '<span><i>08</i>};</span>'
    ].join("")
  };
  const codeFileNames = { app: "app.tsx", styles: "styles.css", route: "route.ts" };
  const codeAssistantMessages = {
    app: "i’ve mapped the current structure. where should we take it next?",
    styles: "the visual system is shared. every surface follows the same rhythm.",
    route: "three products, one place to enter. the paths stay clear."
  };
  codeFiles.forEach((button) => {
    button.addEventListener("click", () => {
      const file = button.dataset.codeFile;
      if (!codeSnippets[file]) return;
      codeFiles.forEach((item) => item.classList.toggle("is-current", item === button));
      codeTabName.textContent = codeFileNames[file];
      codeLines.innerHTML = codeSnippets[file];
      codeAssistantCopy.textContent = codeAssistantMessages[file];
    });
  });
  $(".assistant-menu").addEventListener("click", (event) => {
    const hidden = codeApp.classList.toggle("assistant-hidden");
    event.currentTarget.setAttribute("aria-expanded", String(!hidden));
  });

  applyProject(0, { force: true });

/* Click projects five times to reveal the hidden infinite idea board. */
  /* The board is intentionally hidden: click the projects title five times. */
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
    top.append(grip, remove);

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
      console.warn("fleed board data could not be read.", error);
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

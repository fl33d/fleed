(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  const projects = $$(".project-row").map((row, index) => ({
    id: row.dataset.project,
    row,
    index: index + 1,
    name: $("h3", row).textContent.trim(),
    category: $(".project-overline", row).children[1].textContent.trim(),
    status: $(".project-state", row).textContent.trim(),
    description: $(".project-description", row).textContent.trim(),
    stack: $(".project-stack", row).textContent.trim(),
    image: $("img", row).getAttribute("src"),
    alt: $("img", row).alt,
    live: $(".project-action--primary", row)?.getAttribute("href") || null,
    source: [...$(".project-actions", row).querySelectorAll("a")].find(link => link.textContent.toLowerCase().includes("source"))?.href || "https://github.com/fl33d/fleed"
  }));

  // The screenshot viewer uses only the genuine captures supplied by each project.
  const previewDialog = $("#preview-dialog");
  const previewImage = $("#preview-image");
  let previewIndex = 0;

  function renderPreview(index) {
    previewIndex = (index + projects.length) % projects.length;
    const project = projects[previewIndex];
    previewImage.src = project.image;
    previewImage.alt = project.alt;
    $("#preview-title").textContent = project.name;
    $("#preview-description").textContent = project.description;
    $("#preview-count").textContent =
      String(previewIndex + 1).padStart(2, "0") + " / " + String(projects.length).padStart(2, "0");
    $("#preview-stage").dataset.project = project.id;
    const link = $("#preview-link");
    link.href = project.live || project.source;
    link.textContent = project.live ? "Open project ↗" : "View source ↗";
  }

  function openPreview(id) {
    const index = projects.findIndex(project => project.id === id);
    if (index < 0) return;
    renderPreview(index);
    previewDialog.showModal();
  }

  $$(".project-visual").forEach(button => {
    button.addEventListener("click", () => openPreview(button.dataset.preview));
  });
  $("#preview-close").addEventListener("click", () => previewDialog.close());
  $("#preview-back").addEventListener("click", () => previewDialog.close());
  $("#preview-previous").addEventListener("click", () => renderPreview(previewIndex - 1));
  $("#preview-next").addEventListener("click", () => renderPreview(previewIndex + 1));
  previewDialog.addEventListener("click", event => {
    if (event.target === previewDialog) previewDialog.close();
  });
  document.addEventListener("keydown", event => {
    if (!previewDialog.open) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      renderPreview(previewIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      renderPreview(previewIndex - 1);
    }
  });

  // Keyboard-first search, available from the header or Command/Ctrl + K.
  const searchDialog = $("#search-dialog");
  const searchInput = $("#search-input");
  const searchResults = $("#search-results");
  let activeSearchIndex = 0;

  function matchingProjects(query) {
    const term = query.trim().toLowerCase();
    return projects.filter(project => [
      project.name, project.category, project.status, project.description, project.stack
    ].join(" ").toLowerCase().includes(term));
  }

  function drawSearch(query) {
    const matches = matchingProjects(query);
    activeSearchIndex = 0;
    searchResults.innerHTML = matches.length
      ? matches.map((project, index) =>
          '<button class="search-result ' + (index === 0 ? "is-active" : "") +
          '" type="button" data-search-id="' + project.id + '">' +
          '<span class="search-result-number">' + String(project.index).padStart(2, "0") + '</span>' +
          '<span class="search-result-copy"><strong>' + escapeHTML(project.name) +
          '</strong><small>' + escapeHTML(project.category) + ' · ' +
          escapeHTML(project.status) + '</small></span><span aria-hidden="true">↗</span></button>'
        ).join("")
      : '<div class="search-empty">No matching projects.</div>';

    $$("[data-search-id]", searchResults).forEach(button => {
      button.addEventListener("click", () => {
        const project = projects.find(item => item.id === button.dataset.searchId);
        searchDialog.close();
        project?.row.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => $(".project-visual", project.row).focus({ preventScroll: true }), 250);
      });
    });
  }

  function showSearch() {
    searchInput.value = "";
    drawSearch("");
    searchDialog.showModal();
    window.requestAnimationFrame(() => searchInput.focus());
  }

  $("#search-open").addEventListener("click", showSearch);
  searchInput.addEventListener("input", () => drawSearch(searchInput.value));
  searchInput.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      searchDialog.close();
      return;
    }
    const items = $$("[data-search-id]", searchResults);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!items.length) return;
      activeSearchIndex = (activeSearchIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((item, index) => item.classList.toggle("is-active", index === activeSearchIndex));
      items[activeSearchIndex].scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      items[activeSearchIndex]?.click();
    }
  });

  document.addEventListener("keydown", event => {
    const target = event.target;
    const typing = target instanceof Element && target.matches("input, textarea, select, [contenteditable=true]");
    const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
    if (!searchDialog.open && !previewDialog.open && !typing && (shortcut || event.key === "/")) {
      event.preventDefault();
      showSearch();
    }
  });

  // Reveal elements only when they enter the viewport; no autoplay or parallax.
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Keep the selected navigation item in sync with the section on screen.
  const navLinks = $$(".nav-link[href^='#']");
  const observedSections = [$("#projects"), $("#technology")].filter(Boolean);
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach(link => {
        const active = link.getAttribute("href") === "#" + visible.target.id;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, .1, .25, .5] });
    observedSections.forEach(section => navObserver.observe(section));
  }
})();

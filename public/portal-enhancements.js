(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const projects = {
    folio: {
      name: "Fleedfolio",
      category: "Portfolio builder",
      status: "live",
      statusLabel: "Live",
      image: "/previews/gallery/folio-live-editor.webp",
      alt: "Fleedfolio portfolio editor",
      description: "Edit a portfolio on the page, preview the finished layout and publish it when it is ready.",
      stack: ["React", "TypeScript", "TanStack Start", "Cloudflare Workers"],
      open: "https://folio.fleed.app",
      openLabel: "Open Fleedfolio",
      source: "https://github.com/fl33d/fleedfolio"
    },
    studeed: {
      name: "StudeeD",
      category: "Learning platform",
      status: "live",
      statusLabel: "Live",
      image: "/previews/gallery/studeed-subjects-wide.webp",
      alt: "StudeeD learning and subject interface",
      description: "A browser-based learning space for GCSE practice, worked explanations and progress that stays on the device.",
      stack: ["TypeScript", "HTML", "CSS", "Cloudflare Workers"],
      open: "https://study.fleed.app",
      openLabel: "Open StudeeD",
      source: "https://github.com/fl33d/studeed"
    },
    code: {
      name: "Code",
      category: "AI coding environment",
      status: "local",
      statusLabel: "In development",
      image: "/previews/gallery/code-workspace.webp",
      alt: "Code development workspace showing its chat, model routing and project actions",
      description: "An AI-assisted development environment being built around multi-model collaboration, project context and the path from idea to shipped code.",
      stack: ["Python", "TypeScript", "React", "FastAPI", "LangGraph", "PostgreSQL", "Docker"],
      open: null,
      openLabel: "In development",
      source: "https://github.com/fl33d/fleedai"
    }
  };

  const order = ["folio", "studeed", "code"];
  const previewList = order.map(id => projects[id]);
  let viewerIndex = 0;
  let searchIndex = 0;
  let activeFilter = "all";

  const escapeHTML = value => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  function projectCard(id) {
    const project = projects[id];
    const projectIndex = String(order.indexOf(id) + 1).padStart(2, "0");
    const statusClass = project.status === "local" ? "is-local" : "is-live";
    const primaryAction = project.open
      ? '<a class="primary-link" href="' + project.open + '" target="_blank" rel="noreferrer">' + project.openLabel + ' ↗</a>'
      : '<span class="development-note">' + project.openLabel + '</span>';

    return '<article class="project-card" id="project-' + id + '" data-project-card="' + id + '">' +
      '<button class="project-image-button" type="button" data-preview="' + id + '" aria-label="View ' + project.name + ' screenshot">' +
        '<img src="' + project.image + '" alt="' + project.alt + '" loading="' + (id === "folio" ? "eager" : "lazy") + '" fetchpriority="' + (id === "folio" ? "high" : "auto") + '" decoding="async" draggable="false">' +
        '<span class="project-image-action">View capture <span aria-hidden="true">↗</span></span>' +
      '</button>' +
      '<div class="project-card-body">' +
        '<div class="project-card-meta">' +
          '<span class="project-meta-main"><span class="project-index" aria-hidden="true">' + projectIndex + '</span><span class="project-category">' + project.category + '</span></span>' +
          '<span class="project-status ' + statusClass + '">' + project.statusLabel + '</span>' +
        '</div>' +
        '<div class="project-card-title-row"><h2>' + project.name + '</h2></div>' +
        '<p class="project-summary">' + project.description + '</p>' +
        '<p class="project-stack">' + project.stack.join(" · ") + '</p>' +
        '<div class="project-card-actions">' + primaryAction +
          '<a href="' + project.source + '" target="_blank" rel="noreferrer">Source code ↗</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  const grid = $("#project-grid");
  const emptyProjects = $("#empty-projects");

  function renderProjects(filter = activeFilter) {
    activeFilter = filter;
    const visible = order.filter(id => filter === "all" || projects[id].status === filter || (filter === "other" && projects[id].status === "other"));
    grid.innerHTML = visible.map(projectCard).join("");
    emptyProjects.hidden = visible.length > 0;
    grid.hidden = visible.length === 0;
  }

  renderProjects();

  $$(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      $$(".filter-button").forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      renderProjects(filter);
    });
  });

  const layoutButtons = $$(".layout-button");
  layoutButtons.forEach(button => {
    button.addEventListener("click", () => {
      const layout = button.dataset.layout;
      grid.classList.toggle("is-list", layout === "list");
      layoutButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
    });
  });

  // A real screenshot viewer; the captures are never wrapped in fabricated browser chrome.
  const viewer = $("#preview-viewer");
  const viewerImage = $("#viewer-image");

  function renderViewer(index) {
    viewerIndex = (index + previewList.length) % previewList.length;
    const project = previewList[viewerIndex];
    $(".viewer-stage").dataset.project = order[viewerIndex];
    viewerImage.src = project.image;
    viewerImage.alt = project.alt;
    $("#viewer-title").textContent = project.name;
    $("#viewer-description").textContent = project.description;
    $("#viewer-count").textContent =
      String(viewerIndex + 1).padStart(2, "0") + " / " + String(previewList.length).padStart(2, "0");
    const link = $("#viewer-link");
    link.href = project.open || project.source;
    link.textContent = project.open ? project.openLabel + " ↗" : "View source ↗";
  }

  function openViewer(id) {
    const index = order.indexOf(id);
    if (index < 0) return;
    renderViewer(index);
    if (!viewer.open) viewer.showModal();
  }

  function stepViewer(direction) {
    renderViewer(viewerIndex + direction);
  }

  grid.addEventListener("click", event => {
    const trigger = event.target.closest("[data-preview]");
    if (trigger) openViewer(trigger.dataset.preview);
  });
  $("#viewer-back").addEventListener("click", () => viewer.close());
  $("#viewer-close").addEventListener("click", () => viewer.close());
  $("#viewer-prev").addEventListener("click", () => stepViewer(-1));
  $("#viewer-next").addEventListener("click", () => stepViewer(1));
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  document.addEventListener("keydown", event => {
    if (!viewer.open) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepViewer(1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepViewer(-1);
    }
  });

  // Keyboard-first project search.
  const searchDialog = $("#search-dialog");
  const searchInput = $("#search-input");
  const searchList = $("#search-list");

  function searchProjects(query) {
    const term = query.trim().toLowerCase();
    return order.filter(id => {
      const project = projects[id];
      const searchable = [
        project.name,
        project.category,
        project.statusLabel,
        project.status,
        project.description,
        ...project.stack
      ].join(" ").toLowerCase();
      return !term || searchable.includes(term);
    });
  }

  function drawSearch(query) {
    const matches = searchProjects(query);
    searchIndex = 0;
    searchList.innerHTML = matches.length
      ? matches.map((id, index) => {
          const project = projects[id];
          return '<button type="button" class="search-item ' + (index === 0 ? "active" : "") + '" data-search-project="' + id + '">' +
            '<span class="search-item-copy"><b>' + project.name + '</b><small>' + project.category + ' · ' + project.statusLabel + '</small></span>' +
            '<span aria-hidden="true">↗</span></button>';
        }).join("")
      : '<div class="search-empty">No matching projects.</div>';

    $$("[data-search-project]", searchList).forEach(button => {
      button.addEventListener("click", () => {
        const id = button.dataset.searchProject;
        const project = projects[id];
        searchDialog.close();
        $$(".filter-button").forEach(item => {
          const active = item.dataset.filter === "all";
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderProjects("all");
        const card = $("#project-" + id);
        if (card) {
          card.scrollIntoView({ block: "center", behavior: "auto" });
          const preview = card.querySelector("[data-preview]");
          preview?.focus({ preventScroll: true });
        }
      });
    });
  }

  function showSearch() {
    searchInput.value = "";
    drawSearch("");
    searchDialog.showModal();
    window.setTimeout(() => searchInput.focus(), 20);
  }

  $("#search-open").addEventListener("click", showSearch);
  searchInput.addEventListener("input", () => drawSearch(searchInput.value));
  searchInput.addEventListener("keydown", event => {
    const items = $$("[data-search-project]", searchList);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!items.length) return;
      searchIndex = (searchIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((item, index) => item.classList.toggle("active", index === searchIndex));
      items[searchIndex].scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter") {
      event.preventDefault();
      items[searchIndex]?.click();
    }
  });
  document.addEventListener("keydown", event => {
    const target = event.target;
    const typing = target instanceof Element &&
      target.matches("input,textarea,select,[contenteditable=true]");
    if (((event.key === "/" && !typing) ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) &&
        !searchDialog.open) {
      event.preventDefault();
      showSearch();
    }
  });

  // Public idea wall: reading is open; posting is handled by GitHub.
  const ideaWall = $("#idea-wall");
  const ideaCompose = $("#idea-compose");
  const ideaFeed = $("#idea-wall-feed");
  const issueApi = "https://api.github.com/repos/fl33d/fleed/issues?state=open&labels=idea-wall&per_page=30&sort=created&direction=desc";
  const createIssue = "https://github.com/fl33d/fleed/issues/new?template=idea-wall.md";

  function safeMarkdownText(value) {
    return String(value || "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/^\s{0,3}#{1,6}\s+/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/[>*_~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function ideaCard(issue) {
    const title = escapeHTML(issue.title || "Untitled idea");
    const raw = safeMarkdownText(issue.body);
    const body = escapeHTML(raw.slice(0, 210));
    const author = escapeHTML(issue.user && issue.user.login || "visitor");
    const date = new Date(issue.created_at);
    const dateLabel = Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
    const href = /^https:\/\/github\.com\/fl33d\/fleed\/issues\/\d+$/.test(issue.html_url || "")
      ? issue.html_url
      : "https://github.com/fl33d/fleed/issues";

    return '<article class="idea-post"><h3>' + title + '</h3>' +
      (body ? '<p>' + body + (raw.length > 210 ? "…" : "") + '</p>' : "") +
      '<div class="idea-post-meta"><span>@' + author + (dateLabel ? " · " + dateLabel : "") + '</span>' +
      '<a href="' + href + '" target="_blank" rel="noreferrer">' +
      (issue.comments ? issue.comments + " replies ↗" : "Open ↗") + '</a></div></article>';
  }

  async function loadIdeaWall() {
    ideaFeed.innerHTML = '<div class="idea-loading">Finding the notes…</div>';
    try {
      const response = await fetch(issueApi, {
        headers: {
          "Accept": "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28"
        }
      });
      if (!response.ok) throw new Error("Could not load the public board");
      const data = await response.json();
      const issues = Array.isArray(data) ? data.filter(issue => !issue.pull_request) : [];
      ideaFeed.innerHTML = issues.length
        ? issues.map(ideaCard).join("")
        : '<div class="idea-empty"><b>Nothing here yet.</b><span>Leave the first thought.</span></div>';
    } catch {
      ideaFeed.innerHTML = '<div class="idea-error">The wall is unavailable right now.<a href="https://github.com/fl33d/fleed/issues?q=is%3Aissue+is%3Aopen+label%3Aidea-wall" target="_blank" rel="noreferrer">See it on GitHub ↗</a></div>';
    }
  }

  $("#idea-wall-open").addEventListener("click", () => {
    ideaWall.showModal();
    loadIdeaWall();
  });
  $("#idea-wall-close").addEventListener("click", () => ideaWall.close());
  ideaWall.addEventListener("click", event => {
    if (event.target === ideaWall) ideaWall.close();
  });
  $("#idea-compose-open").addEventListener("click", () => ideaCompose.showModal());
  $("#idea-compose-close").addEventListener("click", () => ideaCompose.close());
  ideaCompose.addEventListener("click", event => {
    if (event.target === ideaCompose) ideaCompose.close();
  });
  $("#idea-compose-form").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("#public-idea-title").value.trim().slice(0, 100);
    const body = $("#public-idea-body").value.trim().slice(0, 1200);
    if (!title) return;
    const params = new URLSearchParams();
    params.set("title", "[Idea] " + title);
    if (body) params.set("body", body);
    params.set("labels", "idea-wall");
    window.open(createIssue + "&" + params.toString(), "_blank", "noopener,noreferrer");
    ideaCompose.close();
    event.currentTarget.reset();
  });

  // Mobile navigation follows the same links as desktop.
  const topbar = $(".topbar");
  const mobileMenu = $("#mobile-menu");
  mobileMenu.addEventListener("click", () => {
    const open = topbar.classList.toggle("menu-open");
    mobileMenu.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
    topbar.classList.remove("menu-open");
    mobileMenu.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-label", "Open navigation");
  }));

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !topbar.classList.contains("menu-open")) return;
    topbar.classList.remove("menu-open");
    mobileMenu.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-label", "Open navigation");
    mobileMenu.focus();
  });

  const projectLink = $('.nav-link[href="#projects"]');
  const technologyLink = $('.nav-link[href="#technologies"]');
  const technologySection = $("#technologies");
  if (projectLink && technologyLink && technologySection && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
      const technologiesActive = entries.some(entry => entry.isIntersecting);
      [projectLink, technologyLink].forEach(link => {
        const active = link === (technologiesActive ? technologyLink : projectLink);
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-76px 0px -62% 0px", threshold: 0 });
    navObserver.observe(technologySection);
  }
})();
// Navigation simple pour le livret Al-'Aqidah at-Tahawiyyah

(function () {
  const pages = Array.from(document.querySelectorAll(".book-page"));
  const tocPanel = document.getElementById("toc-panel");
  const btnToc = document.getElementById("btn-toc");
  const btnMode = document.getElementById("btn-mode");
  const btnPrevTop = document.getElementById("btn-prev-top");
  const btnNextTop = document.getElementById("btn-next-top");
  const btnPrevBottom = document.getElementById("btn-prev-bottom");
  const btnNextBottom = document.getElementById("btn-next-bottom");
  const pageIndicator = document.getElementById("page-indicator");
  const tocLinks = Array.from(document.querySelectorAll("[data-go-page]"));

  let currentPage = 0;
  let isBookMode = true;

  function updateUI() {
    pages.forEach((page, index) => {
      page.classList.toggle("active-page", index === currentPage);
    });

    tocLinks.forEach((link) => {
      const target = Number(link.getAttribute("data-go-page"));
      if (link.classList.contains("toc-link")) {
        link.classList.toggle("active", target === currentPage);
      }
    });

    const atStart = currentPage === 0;
    const atEnd = currentPage === pages.length - 1;

    [btnPrevTop, btnPrevBottom].forEach((btn) => {
      btn.disabled = !isBookMode || atStart;
    });
    [btnNextTop, btnNextBottom].forEach((btn) => {
      btn.disabled = !isBookMode || atEnd;
    });

    pageIndicator.textContent = `Page ${currentPage + 1} / ${pages.length}`;
  }

  function goToPage(index, shouldScroll = true) {
    if (index < 0 || index >= pages.length) return;
    currentPage = index;
    updateUI();

    if (isBookMode && shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (!isBookMode && shouldScroll) {
      pages[currentPage].scrollIntoView({ behavior: "smooth", block: "start" });
    }

    const id = pages[currentPage].id;
    if (id && history.replaceState) {
      history.replaceState(null, "", `#${id}`);
    }

    tocPanel.classList.remove("open");
    btnToc.setAttribute("aria-expanded", "false");
  }

  function toggleMode() {
    isBookMode = !isBookMode;
    document.body.classList.toggle("mode-book", isBookMode);
    btnMode.textContent = isBookMode ? "Tout afficher" : "Mode livre";
    updateUI();

    if (isBookMode) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Événements boutons
  btnToc.addEventListener("click", () => {
    const open = tocPanel.classList.toggle("open");
    btnToc.setAttribute("aria-expanded", String(open));
  });

  btnMode.addEventListener("click", toggleMode);

  [btnPrevTop, btnPrevBottom].forEach((btn) => {
    btn.addEventListener("click", () => goToPage(currentPage - 1));
  });

  [btnNextTop, btnNextBottom].forEach((btn) => {
    btn.addEventListener("click", () => goToPage(currentPage + 1));
  });

  tocLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const target = Number(link.getAttribute("data-go-page"));
      goToPage(target);
    });
  });

  // Modal d'avertissement à la première ouverture (mémorisé dans localStorage)
  const STORAGE_KEY = "tahawiyyah_disclaimer_seen";
  const disclaimerModal = document.getElementById("disclaimer-modal");
  const btnCloseModal = document.getElementById("btn-close-modal");

  function hasSeenDisclaimer() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function closeModal() {
    if (!disclaimerModal) return;
    disclaimerModal.hidden = true;
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore si localStorage est bloqué par le navigateur
    }
  }

  if (disclaimerModal && btnCloseModal && !hasSeenDisclaimer()) {
    disclaimerModal.hidden = false;
    btnCloseModal.addEventListener("click", closeModal);
    disclaimerModal.addEventListener("click", (event) => {
      if (event.target === disclaimerModal) closeModal();
    });
  }

  // Navigation clavier (flèches gauche / droite en mode livre)
  document.addEventListener("keydown", (event) => {
    if (disclaimerModal && !disclaimerModal.hidden) {
      if (event.key === "Escape") closeModal();
      return;
    }
    if (!isBookMode) return;
    if (event.key === "ArrowRight") {
      goToPage(currentPage + 1);
    } else if (event.key === "ArrowLeft") {
      goToPage(currentPage - 1);
    }
  });

  // Ouvrir directement la page correspondant au hash s'il existe
  const hash = window.location.hash.replace("#", "");
  if (hash) {
    const idx = pages.findIndex((p) => p.id === hash);
    if (idx !== -1) {
      currentPage = idx;
    }
  }

  updateUI();
})();

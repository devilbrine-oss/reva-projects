/* ==========================================================================
   REVA Science Projects - Presentation Controller
   Pure vanilla JS: scaling, slide navigation, touch swipe, notes, timer,
   slide overview modal, code copy, and Mermaid offline fallback.
   ========================================================================== */

(function () {
  "use strict";

  const STAGE_WIDTH = 1920;
  const STAGE_HEIGHT = 1080;
  const TIMER_SECONDS_DEFAULT = 10 * 60; // 10-minute official presentation limit

  // Core DOM elements
  const stage = document.getElementById("stage");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progressFill = document.getElementById("progressFill");
  const sectionPill = document.getElementById("sectionPill");
  const slideCounter = document.getElementById("slideCounter");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  // Utility bar buttons & modals
  const notesBtn = document.getElementById("notesBtn");
  const overviewBtn = document.getElementById("overviewBtn");
  const closeOverviewBtn = document.getElementById("closeOverviewBtn");
  const overviewModal = document.getElementById("overviewModal");
  const overviewGrid = document.getElementById("overviewGrid");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  // Presenter timer elements
  const timerBtn = document.getElementById("timerBtn");
  const timerWidget = document.getElementById("timerWidget");
  const timerDisplay = document.getElementById("timerDisplay");
  const timerToggleBtn = document.getElementById("timerToggleBtn");
  const timerResetBtn = document.getElementById("timerResetBtn");

  let currentIndex = 0;

  /* --------------------------------------------------------------------------
     1. Responsive 16:9 Stage Scaling
     Scales the fixed 1920x1080 stage to fit any smart board or laptop screen.
     -------------------------------------------------------------------------- */
  function scaleStage() {
    if (!stage) return;
    const scaleX = window.innerWidth / STAGE_WIDTH;
    const scaleY = window.innerHeight / STAGE_HEIGHT;
    const scale = Math.min(scaleX, scaleY);
    stage.style.transform = "scale(" + scale + ")";
  }

  /* --------------------------------------------------------------------------
     2. URL Hash Sync (#slide-1 .. #slide-N)
     Keeps the active slide across page refreshes.
     -------------------------------------------------------------------------- */
  function parseSlideFromHash() {
    const match = window.location.hash.match(/^#slide-(\d+)$/i);
    if (!match) return 0;
    const num = parseInt(match[1], 10);
    if (Number.isNaN(num)) return 0;
    return Math.max(0, Math.min(slides.length - 1, num - 1));
  }

  function syncHash(index) {
    const targetHash = "#slide-" + (index + 1);
    if (window.location.hash !== targetHash) {
      history.replaceState(null, "", targetHash);
    }
  }

  /* --------------------------------------------------------------------------
     3. Slide Navigation & Progress UI
     -------------------------------------------------------------------------- */
  function goToSlide(nextIndex, updateHash) {
    if (slides.length === 0) return;
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
    const prevIndex = currentIndex;
    currentIndex = clamped;

    slides.forEach(function (slide, idx) {
      slide.classList.remove("active", "exit-left");
      if (idx === clamped) {
        slide.classList.add("active");
        slide.setAttribute("aria-hidden", "false");
      } else {
        if (idx < clamped && idx === prevIndex) {
          slide.classList.add("exit-left");
        }
        slide.setAttribute("aria-hidden", "true");
      }
    });

    // Update top section pill, counter, and progress bar
    const activeSlide = slides[clamped];
    if (sectionPill) {
      sectionPill.textContent = activeSlide.dataset.section || "REVA Science Projects";
    }
    if (slideCounter) {
      slideCounter.textContent = (clamped + 1) + " / " + slides.length;
    }
    if (progressFill) {
      const pct = ((clamped + 1) / slides.length) * 100;
      progressFill.style.width = pct + "%";
    }

    // Update Prev / Next button disabled states
    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextBtn) nextBtn.disabled = clamped === slides.length - 1;

    // Highlight current slide in overview modal
    updateOverviewActive(clamped);

    if (updateHash !== false) {
      syncHash(clamped);
    }
  }

  function nextSlide() {
    if (currentIndex < slides.length - 1) {
      goToSlide(currentIndex + 1);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }

  if (prevBtn) prevBtn.addEventListener("click", prevSlide);
  if (nextBtn) nextBtn.addEventListener("click", nextSlide);

  /* --------------------------------------------------------------------------
     4. Touch & Pointer Swipe Navigation (Smart Board Friendly)
     -------------------------------------------------------------------------- */
  let swipeStartX = 0;
  let swipeStartY = 0;
  let isSwiping = false;

  function shouldIgnoreSwipe(target) {
    return Boolean(
      target.closest("button, a, pre, code, .overview-modal, .timer-widget")
    );
  }

  if (stage) {
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (shouldIgnoreSwipe(e.target)) return;
      swipeStartX = e.clientX;
      swipeStartY = e.clientY;
      isSwiping = true;
    });

    stage.addEventListener("pointerup", function (e) {
      if (!isSwiping) return;
      isSwiping = false;
      const dx = e.clientX - swipeStartX;
      const dy = e.clientY - swipeStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
    });

    stage.addEventListener("pointercancel", function () {
      isSwiping = false;
    });
  }

  /* --------------------------------------------------------------------------
     5. Mentor Notes Toggle (Button + 'N' Key)
     -------------------------------------------------------------------------- */
  function toggleMentorNotes() {
    const hidden = document.body.classList.toggle("hide-notes");
    if (notesBtn) {
      notesBtn.setAttribute("aria-pressed", String(!hidden));
      notesBtn.textContent = hidden ? "Notes: Off (N)" : "Notes: On (N)";
    }
  }

  if (notesBtn) {
    notesBtn.addEventListener("click", toggleMentorNotes);
  }

  /* --------------------------------------------------------------------------
     6. Slide Overview Grid Modal (Button + 'O' Key)
     -------------------------------------------------------------------------- */
  function buildOverviewGrid() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = "";
    slides.forEach(function (slide, idx) {
      const heading = slide.querySelector("h1, h2");
      const title = slide.dataset.title || (heading ? heading.textContent.trim() : "Slide " + (idx + 1));

      const item = document.createElement("button");
      item.type = "button";
      item.className = "overview-item";
      item.dataset.index = String(idx);

      const numSpan = document.createElement("span");
      numSpan.className = "overview-item-num";
      numSpan.textContent = String(idx + 1).padStart(2, "0") + " • " + (slide.dataset.section || "");

      const titleSpan = document.createElement("span");
      titleSpan.className = "overview-item-title";
      titleSpan.textContent = title;

      item.appendChild(numSpan);
      item.appendChild(titleSpan);

      item.addEventListener("click", function () {
        goToSlide(idx);
        closeOverview();
      });

      overviewGrid.appendChild(item);
    });
  }

  function updateOverviewActive(index) {
    if (!overviewGrid) return;
    const items = overviewGrid.querySelectorAll(".overview-item");
    items.forEach(function (item, idx) {
      item.classList.toggle("current", idx === index);
    });
  }

  function openOverview() {
    if (!overviewModal) return;
    overviewModal.classList.add("open");
    overviewModal.setAttribute("aria-hidden", "false");
    if (overviewBtn) overviewBtn.setAttribute("aria-pressed", "true");
  }

  function closeOverview() {
    if (!overviewModal) return;
    overviewModal.classList.remove("open");
    overviewModal.setAttribute("aria-hidden", "true");
    if (overviewBtn) overviewBtn.setAttribute("aria-pressed", "false");
  }

  function toggleOverview() {
    if (!overviewModal) return;
    if (overviewModal.classList.contains("open")) closeOverview();
    else openOverview();
  }

  if (overviewBtn) overviewBtn.addEventListener("click", toggleOverview);
  if (closeOverviewBtn) closeOverviewBtn.addEventListener("click", closeOverview);

  /* --------------------------------------------------------------------------
     7. Fullscreen Toggle (Button + 'F' Key)
     -------------------------------------------------------------------------- */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen().catch(function () {});
    }
  }

  document.addEventListener("fullscreenchange", function () {
    if (fullscreenBtn) {
      const isFs = Boolean(document.fullscreenElement);
      fullscreenBtn.setAttribute("aria-pressed", String(isFs));
      fullscreenBtn.textContent = isFs ? "Exit Full (F)" : "Fullscreen (F)";
    }
    scaleStage();
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreen);
  }

  /* --------------------------------------------------------------------------
     8. 10-Minute Presenter Countdown Timer (Button + 'T' Key)
     -------------------------------------------------------------------------- */
  let timerRemaining = TIMER_SECONDS_DEFAULT;
  let timerInterval = null;

  function renderTimer() {
    if (!timerDisplay) return;
    const mins = Math.floor(timerRemaining / 60);
    const secs = timerRemaining % 60;
    timerDisplay.textContent =
      String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
    timerDisplay.classList.toggle("warning", timerRemaining <= 60);
  }

  function stopTimerInterval() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (timerToggleBtn) timerToggleBtn.textContent = "Start";
  }

  function toggleTimerRun() {
    if (timerInterval) {
      stopTimerInterval();
      return;
    }
    if (timerRemaining <= 0) timerRemaining = TIMER_SECONDS_DEFAULT;
    if (timerToggleBtn) timerToggleBtn.textContent = "Pause";
    timerInterval = setInterval(function () {
      if (timerRemaining > 0) {
        timerRemaining -= 1;
        renderTimer();
      } else {
        stopTimerInterval();
      }
    }, 1000);
  }

  function resetTimer() {
    stopTimerInterval();
    timerRemaining = TIMER_SECONDS_DEFAULT;
    renderTimer();
  }

  function toggleTimerWidget() {
    if (!timerWidget) return;
    const visible = timerWidget.classList.toggle("visible");
    if (timerBtn) timerBtn.setAttribute("aria-pressed", String(visible));
  }

  if (timerBtn) timerBtn.addEventListener("click", toggleTimerWidget);
  if (timerToggleBtn) timerToggleBtn.addEventListener("click", toggleTimerRun);
  if (timerResetBtn) timerResetBtn.addEventListener("click", resetTimer);

  /* --------------------------------------------------------------------------
     9. Copy Code Buttons (Works both online and offline via file://)
     -------------------------------------------------------------------------- */
  function fallbackCopyText(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
    } catch (err) {
      // Ignore copy failure in restricted contexts
    }
    document.body.removeChild(area);
  }

  function initCopyButtons() {
    const buttons = document.querySelectorAll(".copy-btn");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const wrap = btn.closest(".code-wrap");
        const pre = wrap ? wrap.querySelector("pre") : null;
        if (!pre) return;
        const text = pre.innerText;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {
            fallbackCopyText(text);
          });
        } else {
          fallbackCopyText(text);
        }

        const original = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () {
          btn.textContent = original;
        }, 1600);
      });
    });
  }

  /* --------------------------------------------------------------------------
     10. Keyboard Navigation & Shortcuts
     -------------------------------------------------------------------------- */
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea") return;

    if (e.key === "Escape" && overviewModal && overviewModal.classList.contains("open")) {
      e.preventDefault();
      closeOverview();
      return;
    }

    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
      case "PageDown":
      case " ":
        if (overviewModal && overviewModal.classList.contains("open")) return;
        e.preventDefault();
        nextSlide();
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
        if (overviewModal && overviewModal.classList.contains("open")) return;
        e.preventDefault();
        prevSlide();
        break;
      case "Home":
        e.preventDefault();
        goToSlide(0);
        break;
      case "End":
        e.preventDefault();
        goToSlide(slides.length - 1);
        break;
      case "n":
      case "N":
        e.preventDefault();
        toggleMentorNotes();
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "t":
      case "T":
        e.preventDefault();
        toggleTimerWidget();
        break;
      case "o":
      case "O":
        e.preventDefault();
        toggleOverview();
        break;
      default:
        break;
    }
  });

  /* --------------------------------------------------------------------------
     11. Mermaid Diagram Support (Online CDN with Offline SVG Fallback)
     -------------------------------------------------------------------------- */
  function initMermaidFallback() {
    const liveNodes = document.querySelectorAll(".mermaid-live");
    const fallbackNodes = document.querySelectorAll(".mermaid-fallback");

    if (typeof window.mermaid !== "undefined" && liveNodes.length > 0) {
      try {
        window.mermaid.initialize({ startOnLoad: false, theme: "dark" });
        window.mermaid.run({ nodes: liveNodes }).then(function () {
          fallbackNodes.forEach(function (el) { el.style.display = "none"; });
          liveNodes.forEach(function (el) { el.style.display = "block"; });
        }).catch(function () {
          // Keep SVG fallback visible if Mermaid rendering fails
        });
      } catch (err) {
        // Offline or blocked CDN: fallback SVG remains visible
      }
    }
  }

  /* --------------------------------------------------------------------------
     12. Bootstrap
     -------------------------------------------------------------------------- */
  window.addEventListener("resize", scaleStage);
  window.addEventListener("hashchange", function () {
    goToSlide(parseSlideFromHash(), false);
  });

  scaleStage();
  buildOverviewGrid();
  initCopyButtons();
  renderTimer();
  goToSlide(parseSlideFromHash(), true);
  initMermaidFallback();
})();

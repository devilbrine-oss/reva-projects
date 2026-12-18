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

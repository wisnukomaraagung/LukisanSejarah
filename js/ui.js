// ============================================================
// UI.JS - Mengatur elemen HUD: info panel keterangan sejarah,
// minimap, compass, prompt interaksi, dan NARASI SUARA otomatis
// per lukisan (Web Speech API).
// ============================================================

const UIManager = (function () {
  const infoPanel = document.getElementById("infoPanel");
  const infoTitle = document.getElementById("infoTitle");
  const infoDesc = document.getElementById("infoDesc");
  const infoMeta = document.getElementById("infoMeta");
  const promptHint = document.getElementById("promptHint");
  const compassStrip = document.getElementById("compassStrip");
  const minimapCanvas = document.getElementById("minimap");
  const minimapCtx = minimapCanvas.getContext("2d");

  let currentNearby = null;
  let infoVisible = false;
  let narrationEnabled = true;

  function init() {
    // Toggle narasi suara (opsional — hanya dipasang jika elemennya ada di HTML)
    const narrationToggle = document.getElementById("narrationToggle");
    if (narrationToggle) {
      narrationToggle.addEventListener("change", (e) => {
        narrationEnabled = e.target.checked;
        if (!narrationEnabled) stopSpeaking();
      });
    }
  }

  // ---------- NARASI SUARA (Web Speech API) ----------
  function speak(text) {
    if (!narrationEnabled) return;
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel(); // hentikan narasi sebelumnya kalau masih jalan
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function findNearestArtifact(playerPos, interactables) {
    let nearest = null;
    let minDist = Infinity;
    interactables.forEach((item) => {
      const dist = playerPos.distanceTo(item.worldPos);
      if (dist < minDist) {
        minDist = dist;
        nearest = item;
      }
    });
    if (minDist <= CONFIG.interactDistance) {
      return nearest;
    }
    return null;
  }

  function updateProximity(playerPos, interactables) {
    const nearby = findNearestArtifact(playerPos, interactables);

    if (nearby && nearby !== currentNearby) {
      currentNearby = nearby;
      if (!infoVisible) {
        promptHint.classList.add("visible");
      }
    } else if (!nearby && currentNearby) {
      currentNearby = null;
      promptHint.classList.remove("visible");
      stopSpeaking();
      hideInfo();
    }
  }

  function toggleInfo() {
    if (!currentNearby) return;
    if (infoVisible) {
      hideInfo();
    } else {
      showInfo(currentNearby.data);
    }
  }

  function showInfo(data) {
    infoTitle.textContent = data.name;
    infoDesc.textContent = data.description;
    infoMeta.textContent = "Periode: " + data.period;
    infoPanel.classList.add("visible");
    promptHint.classList.remove("visible");
    infoVisible = true;

    speak(data.name + ". " + data.period + ". " + data.description);
  }

  function hideInfo() {
    infoPanel.classList.remove("visible");
    infoVisible = false;
    stopSpeaking();
    if (currentNearby) {
      promptHint.classList.add("visible");
    }
  }

  function updateCompass(yawRadians) {
    let deg = (THREE.MathUtils.radToDeg(yawRadians) + 360) % 360;
    const offsetPx = (deg / 360) * 440;
    compassStrip.style.transform = `translateX(${-offsetPx}px)`;
  }

  function updateMinimap(playerPos, yawRadians, interactables) {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    minimapCtx.clearRect(0, 0, w, h);

    const roomR = CONFIG.roomRadius;
    const mapRadius = (Math.min(w, h) - 16) / 2;
    const scale = mapRadius / roomR;
    const cx = w / 2;
    const cy = h / 2;

    function toMap(x, z) {
      return {
        mx: cx + x * scale,
        my: cy + z * scale,
      };
    }

    minimapCtx.beginPath();
    minimapCtx.arc(cx, cy, mapRadius, 0, Math.PI * 2);
    minimapCtx.fillStyle = "rgba(180,160,110,0.25)";
    minimapCtx.fill();
    minimapCtx.strokeStyle = "#8a703f";
    minimapCtx.stroke();

    interactables.forEach((item) => {
      const p = toMap(item.data.position.x, item.data.position.z);
      minimapCtx.fillStyle = "#d4af6a";
      minimapCtx.beginPath();
      minimapCtx.arc(p.mx, p.my, 3, 0, Math.PI * 2);
      minimapCtx.fill();
    });

    const pp = toMap(playerPos.x, playerPos.z);
    minimapCtx.save();
    minimapCtx.translate(pp.mx, pp.my);
    minimapCtx.rotate(yawRadians);
    minimapCtx.fillStyle = "#ff5050";
    minimapCtx.beginPath();
    minimapCtx.moveTo(0, -6);
    minimapCtx.lineTo(4, 5);
    minimapCtx.lineTo(-4, 5);
    minimapCtx.closePath();
    minimapCtx.fill();
    minimapCtx.restore();
  }

  function setLoadingProgress(loaded, total) {
    const pct = Math.round((loaded / total) * 100);
    document.getElementById("loadingBarInner").style.width = pct + "%";
  }

  function hideLoadingOverlay() {
    document.getElementById("loadingOverlay").style.display = "none";
  }

  return {
    init: init,
    updateProximity: updateProximity,
    toggleInfo: toggleInfo,
    updateCompass: updateCompass,
    updateMinimap: updateMinimap,
    setLoadingProgress: setLoadingProgress,
    hideLoadingOverlay: hideLoadingOverlay,
  };
})();
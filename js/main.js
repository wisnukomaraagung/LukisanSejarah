// ============================================================
// MAIN.JS - Entry point. Menyatukan scene, kamera, renderer,
// dan render loop. Mengatur alur start screen -> pointer lock ->
// game loop berjalan.
// ============================================================

let scene, camera, renderer;
let clock;
let interactables = [];

function initScene() {
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1a130a, 10, 26);

  camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, CONFIG.playerHeight, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  document.getElementById("canvasContainer").appendChild(renderer.domElement);

  clock = new THREE.Clock();
}

function buildWorld() {
  createSky(scene);

  RoomBuilder.build(scene);

  interactables = ArtifactBuilder.build(scene);

  ParticleSystem.build(scene, interactables);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);
  const deltaTime = Math.min(clock.getDelta(), 0.1);
  const elapsedTime = clock.getElapsedTime();

  Player.update(deltaTime);
  ParticleSystem.update(deltaTime, elapsedTime);

  if (Player.isLocked()) {
    const pos = Player.getPosition();
    const yaw = Player.getYaw();
    UIManager.updateProximity(pos, interactables);
    UIManager.updateCompass(yaw);
    UIManager.updateMinimap(pos, yaw, interactables);
  }

  renderer.render(scene, camera);
}

function setupInteraction() {
  document.addEventListener("keydown", (e) => {
    if (e.code === "KeyE") {
      UIManager.toggleInfo();
    }
  });
}

function setupStartScreen() {
  const blocker = document.getElementById("blocker");
  const startBtn = document.getElementById("startBtn");

  startBtn.addEventListener("click", () => {
    Player.lock();
  });

  document.addEventListener("pointerlockchange", () => {
    if (Player.isLocked()) {
      blocker.style.display = "none";
    } else {
      blocker.style.display = "flex";
    }
  });
}

function init() {
  // Guard: pastikan PointerLockControls sudah ter-load sebelum lanjut
  if (typeof THREE === "undefined") {
    document.querySelector("#loadingOverlay div").textContent = "ERROR: Three.js gagal dimuat. Periksa koneksi internet.";
    return;
  }
  if (typeof THREE.PointerLockControls === "undefined") {
    document.querySelector("#loadingOverlay div").textContent = "ERROR: PointerLockControls gagal dimuat. Periksa koneksi internet.";
    return;
  }

  initScene();

  TextureManager.loadAll(
    (loaded, total) => {
      UIManager.setLoadingProgress(loaded, total);
    },
    () => {
      try {
        buildWorld();

        const controls = Player.init(camera, renderer.domElement);
        scene.add(controls.getObject());

        UIManager.init();
        setupInteraction();
        setupStartScreen();

        UIManager.hideLoadingOverlay();
        animate();
      } catch (err) {
        console.error("[Museum] Error saat inisialisasi:", err);
        document.querySelector("#loadingOverlay div").textContent = "ERROR: " + err.message;
      }
    }
  );

  window.addEventListener("resize", onWindowResize);
}

init();

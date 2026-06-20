// ============================================================
// PARTICLES.JS - Particle system efek "spotlight magic" / sparkle
// yang melayang di atas tiap artefak penting. Memenuhi spesifikasi
// soal poin 3.f (sistem partikel).
// ============================================================

const ParticleSystem = (function () {
  let systems = []; // { points, basePositions, speeds, anchor }
  let enabled = true;

  function createSparkleTexture() {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,244,210,1)");
    grad.addColorStop(0.4, "rgba(255,220,150,0.8)");
    grad.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  function build(scene, interactables) {
    const sparkleTex = createSparkleTexture();
    systems = [];

    interactables.forEach((item) => {
      const count = 40;
      const positions = new Float32Array(count * 3);
      const speeds = new Float32Array(count);
      const radii = new Float32Array(count);
      const angles = new Float32Array(count);
      const heights = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const radius = 0.15 + Math.random() * 0.35;
        const angle = Math.random() * Math.PI * 2;
        const height = Math.random() * 1.0;

        radii[i] = radius;
        angles[i] = angle;
        heights[i] = height;
        speeds[i] = 0.3 + Math.random() * 0.6;

        positions[i * 3] = item.particleAnchor.x + Math.cos(angle) * radius;
        positions[i * 3 + 1] = item.particleAnchor.y + height;
        positions[i * 3 + 2] = item.particleAnchor.z + Math.sin(angle) * radius;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.06,
        map: sparkleTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      systems.push({
        points: points,
        anchor: item.particleAnchor,
        radii: radii,
        angles: angles,
        heights: heights,
        speeds: speeds,
        count: count,
      });
    });
  }

  function update(deltaTime, elapsedTime) {
    if (!enabled) return;
    systems.forEach((sys) => {
      const posAttr = sys.points.geometry.attributes.position;
      for (let i = 0; i < sys.count; i++) {
        const t = elapsedTime * sys.speeds[i] + i;
        const bob = Math.sin(t * 1.5) * 0.15;
        const rot = sys.angles[i] + elapsedTime * 0.4 * sys.speeds[i];

        posAttr.array[i * 3] = sys.anchor.x + Math.cos(rot) * sys.radii[i];
        posAttr.array[i * 3 + 1] = sys.anchor.y + ((sys.heights[i] + bob) % 1.0);
        posAttr.array[i * 3 + 2] = sys.anchor.z + Math.sin(rot) * sys.radii[i];
      }
      posAttr.needsUpdate = true;
    });
  }

  function setEnabled(value) {
    enabled = value;
    systems.forEach((sys) => {
      sys.points.visible = value;
    });
  }

  return {
    build: build,
    update: update,
    setEnabled: setEnabled,
  };
})();

// ============================================================
// ARTIFACTS.JS - Pembuatan 6 lukisan sejarah yang menempel rata
// pada dinding silinder museum (2 lantai). Setiap lukisan terdiri
// dari bingkai, kanvas (presisi sesuai aspect ratio asli gambar),
// dan plakat nama. Posisi Y mengikuti baseY (lantai 1 atau 2).
// ============================================================

const ArtifactBuilder = (function () {
  function build(scene) {
    const interactables = [];

    ARTIFACTS_DATA.forEach((data) => {
      const group = new THREE.Group();
      group.position.set(data.position.x, data.baseY, data.position.z);
      group.rotation.y = data.rotationY;

      const maxW = CONFIG.paintingWidth;
      const maxH = CONFIG.paintingHeight;
      const aspect = TextureManager.getAspectRatio(data.id);

      let W, Hp;
      if (aspect >= maxW / maxH) {
        W = maxW;
        Hp = maxW / aspect;
      } else {
        Hp = maxH;
        W = maxH * aspect;
      }

      const centerY = CONFIG.playerHeight + 0.35;

      const frameThickness = 0.12;
      const frameMat = TextureManager.getMaterial("plaque", { repeat: [1, 1], roughness: 0.45, metalness: 0.35 });
      const frameGeo = new THREE.BoxGeometry(W + frameThickness * 2, Hp + frameThickness * 2, 0.06);
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, centerY, -0.02);
      frame.castShadow = true;
      group.add(frame);

      const canvasMat = TextureManager.getMaterial(data.id, { roughness: 0.9, metalness: 0 });
      const canvasGeo = new THREE.PlaneGeometry(W, Hp);
      const canvasMesh = new THREE.Mesh(canvasGeo, canvasMat);
      canvasMesh.position.set(0, centerY, 0.02);
      canvasMesh.userData.isArtifactCore = true;
      group.add(canvasMesh);

      const plaque = buildPlaque(data);
      plaque.position.set(0, centerY - Hp / 2 - 0.22, 0.03);
      group.add(plaque);

      scene.add(group);

      const inwardOffset = 0.5;
      const worldPos = new THREE.Vector3(
        data.position.x - Math.sin(data.wallAngle) * inwardOffset,
        data.baseY + centerY,
        data.position.z + Math.cos(data.wallAngle) * inwardOffset
      );

      const particleAnchor = new THREE.Vector3(
        data.position.x - Math.sin(data.wallAngle) * 0.35,
        data.baseY + centerY + Hp / 2 + 0.1,
        data.position.z + Math.cos(data.wallAngle) * 0.35
      );

      interactables.push({
        group: group,
        data: data,
        worldPos: worldPos,
        particleAnchor: particleAnchor,
      });
    });

    return interactables;
  }

  function buildPlaque(data) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#c4a868";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#2a2014";
    ctx.font = "bold 22px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(data.name, canvas.width / 2, 38);
    ctx.font = "14px Georgia";
    ctx.fillText(data.period, canvas.width / 2, 64);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const geo = new THREE.PlaneGeometry(0.55, 0.21);
    return new THREE.Mesh(geo, mat);
  }

  return {
    build: build,
  };
})();
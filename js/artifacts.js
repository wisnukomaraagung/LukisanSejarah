// ============================================================
// ARTIFACTS.JS - Bingkai + foto digambar jadi SATU tekstur tunggal
// per lukisan (lewat Canvas 2D), bukan geometry 3D terpisah. Ini
// menjamin bingkai & foto selalu presisi piksel-sempurna menyatu
// di semua sisi, tidak mungkin meleset akibat sudut kamera.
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
      const minSize = 0.7;

      const centerY = CONFIG.playerHeight + 0.35;

      const framedCanvas = buildFramedCanvas(data);
      const frameRatio = framedCanvas.width / framedCanvas.height;

      let totalW, totalH;
      if (frameRatio >= maxW / maxH) {
        totalW = maxW;
        totalH = maxW / frameRatio;
      } else {
        totalH = maxH;
        totalW = maxH * frameRatio;
      }
      if (totalH < minSize) {
        totalH = minSize;
        totalW = totalH * frameRatio;
      }
      if (totalW < minSize) {
        totalW = minSize;
        totalH = totalW / frameRatio;
      }

      const framedTexture = new THREE.CanvasTexture(framedCanvas);
      framedTexture.encoding = THREE.sRGBEncoding;
      framedTexture.needsUpdate = true;
      const combinedMat = new THREE.MeshStandardMaterial({
        map: framedTexture,
        roughness: 0.7,
        metalness: 0.15,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });

      const combinedGeo = new THREE.PlaneGeometry(totalW, totalH);
      const combinedMesh = new THREE.Mesh(combinedGeo, combinedMat);
      combinedMesh.position.set(0, centerY, 0.0);
      combinedMesh.userData.isArtifactCore = true;
      group.add(combinedMesh);

      const backingGeo = new THREE.BoxGeometry(totalW + 0.02, totalH + 0.02, 0.06);
      const backingMat = new THREE.MeshStandardMaterial({ color: 0x2a2014, roughness: 0.8 });
      const backing = new THREE.Mesh(backingGeo, backingMat);
      backing.position.set(0, centerY, -0.04);
      backing.castShadow = true;
      group.add(backing);

      const plaque = buildPlaque(data);
      plaque.position.set(0, centerY - totalH / 2 - 0.22, 0.03);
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
        data.baseY + centerY + totalH / 2 + 0.1,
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

  function buildFramedCanvas(data) {
    const source = TextureManager.getImageSource(data.id);

    // Ambil aspect ratio dari aspectCache yang sudah tersimpan saat load
    const aspect = TextureManager.getAspectRatio(data.id); // width / height

    // Gunakan canvas berukuran tetap 1024px di sisi terpanjang,
    // lalu hitung sisi lain dari aspect ratio.
    // Ini memastikan semua lukisan diperlakukan konsisten apapun resolusi aslinya.
    const BASE = 1024;
    let photoW, photoH;
    if (aspect >= 1) {
      // landscape atau square
      photoW = BASE;
      photoH = Math.round(BASE / aspect);
    } else {
      // portrait
      photoH = BASE;
      photoW = Math.round(BASE * aspect);
    }

    // Border 9% dari sisi terpendek — konsisten untuk semua foto
    const borderSize = Math.round(Math.min(photoW, photoH) * 0.09);

    const canvas = document.createElement("canvas");
    canvas.width  = photoW + borderSize * 2;
    canvas.height = photoH + borderSize * 2;
    const ctx = canvas.getContext("2d");

    // Bingkai emas dengan gradient
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0,   "#e0c285");
    grad.addColorStop(0.5, "#c9a35c");
    grad.addColorStop(1,   "#9c7b3c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Garis dalam bingkai
    ctx.strokeStyle = "#6b5328";
    ctx.lineWidth = Math.max(2, borderSize * 0.08);
    ctx.strokeRect(
      borderSize - ctx.lineWidth / 2,
      borderSize - ctx.lineWidth / 2,
      photoW + ctx.lineWidth,
      photoH + ctx.lineWidth
    );

    // Gambar foto memenuhi area dalam bingkai persis
    if (source) {
      ctx.drawImage(source, borderSize, borderSize, photoW, photoH);
    } else {
      ctx.fillStyle = "#" + (FALLBACK_HEX[data.id] || "999999");
      ctx.fillRect(borderSize, borderSize, photoW, photoH);
    }

    return canvas;
  }

  const FALLBACK_HEX = {
    proklamasi: "8a2e2e", majapahit: "7a5a2e", sriwijaya: "5a3e7a",
    diponegoro: "4a4a2e", prambanan: "7a6a3e", voc: "3e3a2e",
    borobudur: "6b5a3e", sumpahpemuda: "2e5a7a", surabaya: "8a3e2e",
    rempah: "3e6b4a", kaa: "2e6b6a", reformasi: "5a2e2e",
  };

  return {
    build: build,
  };
})();
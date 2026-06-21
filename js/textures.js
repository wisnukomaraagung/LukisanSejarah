// ============================================================
// TEXTURES.JS - Loader tekstur terpusat.
// ============================================================

const TextureManager = (function () {
  const loader = new THREE.TextureLoader();
  const cache = {};
  const aspectCache = {};
  const sourceCache = {};

  const MAX_TEXTURE_SIZE = 1024;

  const TEXTURE_LIST = {
    floor: "textures/floor.jpg",
    wall: "textures/wall.jpg",
    ceiling: "textures/ceiling.jpg",
    pedestal: "textures/pedestal.jpg",
    plaque: "textures/plaque.jpg",

    proklamasi: "textures/lukisan1.jpg",
    majapahit: "textures/lukisan2.jpg",
    sriwijaya: "textures/lukisan7.jpg",
    diponegoro: "textures/lukisan3.jpg",
    prambanan: "textures/lukisan8.jpg",
    voc: "textures/lukisan9.jpg",
    borobudur: "textures/lukisan4.jpg",
    sumpahpemuda: "textures/lukisan5.jpg",
    surabaya: "textures/lukisan10.jpg",
    rempah: "textures/lukisan6.jpg",
    kaa: "textures/lukisan11.jpg",
    reformasi: "textures/lukisan12.jpg",
  };

  const FALLBACK_COLORS = {
    floor: 0x4a3a28,
    wall: 0xc9bd9a,
    ceiling: 0xe8e2cf,
    pedestal: 0xd8d2c0,
    plaque: 0xc4a868,
    proklamasi: 0x8a2e2e,
    majapahit: 0x7a5a2e,
    sriwijaya: 0x5a3e7a,
    diponegoro: 0x4a4a2e,
    prambanan: 0x7a6a3e,
    voc: 0x3e3a2e,
    borobudur: 0x6b5a3e,
    sumpahpemuda: 0x2e5a7a,
    surabaya: 0x8a3e2e,
    rempah: 0x3e6b4a,
    kaa: 0x2e6b6a,
    reformasi: 0x5a2e2e,
  };

  let totalToLoad = 0;
  let loadedCount = 0;
  let onProgressCallback = null;
  let onCompleteCallback = null;

  function loadAll(onProgress, onComplete) {
    onProgressCallback = onProgress;
    onCompleteCallback = onComplete;

    const keys = Object.keys(TEXTURE_LIST);
    totalToLoad = keys.length;
    loadedCount = 0;

    if (totalToLoad === 0) {
      if (onCompleteCallback) onCompleteCallback();
      return;
    }

    keys.forEach((key) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        aspectCache[key] = img.naturalWidth / img.naturalHeight;

        const result = buildOptimizedTexture(img);
        cache[key] = result.texture;
        sourceCache[key] = result.source;
        _markLoaded();
      };

      img.onerror = () => {
        console.warn(`[TextureManager] Gagal memuat tekstur "${key}" dari ${TEXTURE_LIST[key]}. Menggunakan warna fallback.`);
        cache[key] = null;
        _markLoaded();
      };

      img.src = TEXTURE_LIST[key];
    });
  }

  function buildOptimizedTexture(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const longSide = Math.max(w, h);

    let sourceForTexture = img;

    if (longSide > MAX_TEXTURE_SIZE) {
      const scale = MAX_TEXTURE_SIZE / longSide;
      const targetW = Math.round(w * scale);
      const targetH = Math.round(h * scale);

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, targetW, targetH);
      sourceForTexture = canvas;
    }

    const tex = new THREE.Texture(sourceForTexture);
    tex.needsUpdate = true;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.anisotropy = 1;
    return { texture: tex, source: sourceForTexture };
  }

  function _markLoaded() {
    loadedCount++;
    if (onProgressCallback) onProgressCallback(loadedCount, totalToLoad);
    if (loadedCount >= totalToLoad && onCompleteCallback) onCompleteCallback();
  }

  function getMaterial(key, options) {
    options = options || {};
    const tex = cache[key];
    const matParams = {
      roughness: options.roughness !== undefined ? options.roughness : 0.8,
      metalness: options.metalness !== undefined ? options.metalness : 0.1,
    };

    if (tex) {
      matParams.map = tex;
      if (options.repeat) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(options.repeat[0], options.repeat[1]);
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.needsUpdate = true;
      }
    } else {
      matParams.color = FALLBACK_COLORS[key] !== undefined ? FALLBACK_COLORS[key] : 0x999999;
    }

    return new THREE.MeshStandardMaterial(matParams);
  }

  function getTexture(key) {
    return cache[key] || null;
  }

  function getImageSource(key) {
    return sourceCache[key] || null;
  }

  function getAspectRatio(key) {
    if (aspectCache[key] && isFinite(aspectCache[key]) && aspectCache[key] > 0) {
      return aspectCache[key];
    }
    return 4 / 3;
  }

  return {
    loadAll: loadAll,
    getMaterial: getMaterial,
    getTexture: getTexture,
    getAspectRatio: getAspectRatio,
    getImageSource: getImageSource,
    TEXTURE_LIST: TEXTURE_LIST,
  };
})();
const TextureManager = (function () {
  const loader = new THREE.TextureLoader();
  const cache = {};

  const TEXTURE_LIST = {
    // Tekstur ruangan
    floor: "textures/floor.jpg",
    wall: "textures/wall.jpg",
    ceiling: "textures/ceiling.jpg",
    pedestal: "textures/pedestal.jpg",
    plaque: "textures/plaque.jpg",

    // Tekstur 12 lukisan sejarah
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
    reformasi: "textures/lukisan12.webp",
};
  // Warna fallback
  const FALLBACK_COLORS = {
    floor: 0x4a3a28,
    wall: 0xc9bd9a,
    ceiling: 0xe8e2cf,
    pedestal: 0xd8d2c0,
    plaque: 0xc4a868,
    proklamasi: 0x8a2e2e,
    majapahit: 0x7a5a2e,
    diponegoro: 0x4a4a2e,
    borobudur: 0x6b5a3e,
    sumpahpemuda: 0x2e5a7a,
    rempah: 0x3e6b4a,
    sriwijaya: 0x5a3e7a,
    prambanan: 0x7a6a3e,
    voc: 0x3e3a2e,
    surabaya: 0x8a3e2e,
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
      loader.load(
        TEXTURE_LIST[key],
        (tex) => {
          // Default ClampToEdge supaya tekstur (terutama lukisan) tampil presisi
          // tanpa tiling/wrap artifact di tepi. Untuk tekstur yang memang perlu
          // diulang (lantai/dinding), repeat di-set manual lewat getMaterial()
          // dan wrap-nya diubah ke RepeatWrapping saat itu.
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.encoding = THREE.sRGBEncoding;
          cache[key] = tex;
          _markLoaded();
        },
        undefined,
        () => {
          // Gagal load -> fallback null, nanti dipakai warna solid
          console.warn(`[TextureManager] Gagal memuat tekstur "${key}" dari ${TEXTURE_LIST[key]}. Menggunakan warna fallback.`);
          cache[key] = null;
          _markLoaded();
        }
      );
    });
  }

  function _markLoaded() {
    loadedCount++;
    if (onProgressCallback) onProgressCallback(loadedCount, totalToLoad);
    if (loadedCount >= totalToLoad && onCompleteCallback) onCompleteCallback();
  }

  // Mengembalikan THREE.Material yang siap pakai untuk key tertentu.
  // Jika tekstur tersedia -> pakai map. Jika tidak -> pakai warna solid.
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
      }
    } else {
      matParams.color = FALLBACK_COLORS[key] !== undefined ? FALLBACK_COLORS[key] : 0x999999;
    }

    return new THREE.MeshStandardMaterial(matParams);
  }

  function getTexture(key) {
    return cache[key] || null;
  }

  // Mengembalikan rasio aspek asli gambar tekstur (width / height).
  // Dipakai supaya plane lukisan bisa dibuat presisi sesuai proporsi
  // gambar aslinya, bukan dipaksa ukuran tetap (yang bikin gambar
  // gepeng/stretch). Jika tekstur gagal dimuat, fallback ke rasio
  // landscape standar 4:3 supaya tetap ada nilai default yang wajar.
  function getAspectRatio(key) {
    const tex = cache[key];
    if (tex && tex.image && tex.image.width && tex.image.height) {
      return tex.image.width / tex.image.height;
    }
    return 4 / 3;
  }

  return {
    loadAll: loadAll,
    getMaterial: getMaterial,
    getTexture: getTexture,
    getAspectRatio: getAspectRatio,
    TEXTURE_LIST: TEXTURE_LIST,
  };
})();

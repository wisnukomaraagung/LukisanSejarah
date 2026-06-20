// ============================================================
// ROOM.JS - Konstruksi ruangan galeri museum 2 LANTAI berbentuk
// silinder. Lantai dasar penuh, lantai 2 berbentuk RING (donat,
// ada lubang di tengah supaya kelihatan tembus ke lantai dasar),
// dihubungkan TANGGA SPIRAL yang mengikuti kelengkungan dinding.
// ============================================================

const RoomBuilder = (function () {
  function build(scene) {
    const R = CONFIG.roomRadius;
    const H = CONFIG.floorHeight;
    const floor2Y = CONFIG.floor2BaseY;
    const totalHeight = floor2Y + H;

    buildFloor1(scene, R);
    buildFloor2Mezzanine(scene, R, floor2Y);
    buildOuterWalls(scene, R, totalHeight);
    buildCeiling(scene, R, totalHeight);
    buildRailing(scene, floor2Y);
    buildStairs(scene, floor2Y);
    buildPillars(scene, R, totalHeight);
    setupLighting(scene, R, H, floor2Y);

    return {};
  }

  function buildFloor1(scene, R) {
    const floorMat = TextureManager.getMaterial("floor", { repeat: [6, 6], roughness: 0.9 });
    const floorGeo = new THREE.CircleGeometry(R, 48);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    scene.add(floor);
  }

  function buildFloor2Mezzanine(scene, R, floor2Y) {
    const innerR = CONFIG.mezzanineInnerRadius;
    const outerR = CONFIG.mezzanineOuterRadius;

    const ringGeo = new THREE.RingGeometry(innerR, outerR, 48, 1);
    const floorMat = TextureManager.getMaterial("floor", { repeat: [6, 6], roughness: 0.9 });
    const mezzanine = new THREE.Mesh(ringGeo, floorMat);
    mezzanine.rotation.x = -Math.PI / 2;
    mezzanine.position.set(0, floor2Y, 0);
    mezzanine.receiveShadow = true;
    mezzanine.castShadow = true;
    scene.add(mezzanine);

    const undersideMat = TextureManager.getMaterial("ceiling", { repeat: [4, 4], roughness: 1.0 });
    const underside = new THREE.Mesh(ringGeo, undersideMat);
    underside.rotation.x = Math.PI / 2;
    underside.position.set(0, floor2Y - 0.15, 0);
    scene.add(underside);

    const edgeGeo = new THREE.CylinderGeometry(innerR, innerR, 0.15, 48, 1, true);
    const edgeMat = TextureManager.getMaterial("pedestal", { repeat: [8, 1], roughness: 0.6 });
    edgeMat.side = THREE.DoubleSide;
    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.position.set(0, floor2Y - 0.075, 0);
    scene.add(edge);
  }

  function buildOuterWalls(scene, R, totalHeight) {
    const wallMat = TextureManager.getMaterial("wall", { repeat: [14, 2.2], roughness: 0.85 });
    const wallGeo = new THREE.CylinderGeometry(R, R, totalHeight, 48, 1, true);
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(0, totalHeight / 2, 0);
    wall.material.side = THREE.BackSide;
    scene.add(wall);
  }

  function buildCeiling(scene, R, totalHeight) {
    const ceilingMat = TextureManager.getMaterial("ceiling", { repeat: [6, 6], roughness: 1.0 });
    const ceilingGeo = new THREE.CircleGeometry(R, 48);
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, totalHeight, 0);
    scene.add(ceiling);
  }

  function buildRailing(scene, floor2Y) {
    const innerR = CONFIG.mezzanineInnerRadius;
    const railMat = new THREE.MeshStandardMaterial({ color: 0x2a2014, roughness: 0.4, metalness: 0.6 });
    const postCount = 24;
    const railHeight = 0.9;

    for (let i = 0; i < postCount; i++) {
      const angle = (i / postCount) * Math.PI * 2;
      const angleDiff = angleDifference(angle, STAIR_CENTER_ANGLE);
      if (Math.abs(angleDiff) < CONFIG.stairAngleSpan / 2 + 0.15) continue;

      const px = Math.sin(angle) * innerR;
      const pz = -Math.cos(angle) * innerR;

      const postGeo = new THREE.CylinderGeometry(0.025, 0.025, railHeight, 6);
      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(px, floor2Y + railHeight / 2, pz);
      scene.add(post);
    }

    const segments = 64;
    const points = [];
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const angleDiff = angleDifference(angle, STAIR_CENTER_ANGLE);
      if (Math.abs(angleDiff) < CONFIG.stairAngleSpan / 2 + 0.15) continue;
      const px = Math.sin(angle) * innerR;
      const pz = -Math.cos(angle) * innerR;
      points.push(new THREE.Vector3(px, floor2Y + railHeight, pz));
    }
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if (a.distanceTo(b) > 1.5) continue;
      const mid = a.clone().lerp(b, 0.5);
      const dir = b.clone().sub(a);
      const len = dir.length();
      const railGeo = new THREE.CylinderGeometry(0.03, 0.03, len, 6);
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.copy(mid);
      rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      scene.add(rail);
    }
  }

  function angleDifference(a, b) {
    let diff = (a - b) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function buildStairs(scene, floor2Y) {
    const R = CONFIG.roomRadius;
    const stairRadius = R - CONFIG.stairWidth / 2 - 0.3;
    const stepCount = 22;
    const angleSpan = CONFIG.stairAngleSpan;
    const startAngle = STAIR_CENTER_ANGLE - angleSpan / 2;

    const stepMat = TextureManager.getMaterial("pedestal", { repeat: [1, 1], roughness: 0.6 });

    for (let i = 0; i < stepCount; i++) {
      const t = i / (stepCount - 1);
      const angle = startAngle + t * angleSpan;
      const y = t * floor2Y;

      const px = Math.sin(angle) * stairRadius;
      const pz = -Math.cos(angle) * stairRadius;

      const stepGeo = new THREE.BoxGeometry(CONFIG.stairWidth, 0.18, 0.42);
      const step = new THREE.Mesh(stepGeo, stepMat);
      step.position.set(px, y, pz);
      step.rotation.y = angle;
      step.castShadow = true;
      step.receiveShadow = true;
      scene.add(step);
    }

    const railMat = new THREE.MeshStandardMaterial({ color: 0x2a2014, roughness: 0.4, metalness: 0.6 });
    const handrailSegments = 30;
    let prevPoint = null;
    for (let i = 0; i <= handrailSegments; i++) {
      const t = i / handrailSegments;
      const angle = startAngle + t * angleSpan;
      const y = t * floor2Y + 0.95;
      const radiusOuter = stairRadius + CONFIG.stairWidth / 2;
      const px = Math.sin(angle) * radiusOuter;
      const pz = -Math.cos(angle) * radiusOuter;
      const point = new THREE.Vector3(px, y, pz);

      if (prevPoint) {
        const dir = point.clone().sub(prevPoint);
        const len = dir.length();
        const mid = prevPoint.clone().lerp(point, 0.5);
        const segGeo = new THREE.CylinderGeometry(0.03, 0.03, len, 6);
        const seg = new THREE.Mesh(segGeo, railMat);
        seg.position.copy(mid);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        scene.add(seg);
      }
      prevPoint = point;
    }
  }

  function buildPillars(scene, R, totalHeight) {
    const pillarMat = TextureManager.getMaterial("pedestal", { repeat: [1, 3], roughness: 0.6 });
    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const angle = ((i + 0.5) / TOTAL_SLOTS) * Math.PI * 2;
      const diff = angleDifference(angle, STAIR_CENTER_ANGLE);
      if (Math.abs(diff) < CONFIG.stairAngleSpan / 2 + 0.2) continue;

      const px = Math.sin(angle) * (R - 0.15);
      const pz = -Math.cos(angle) * (R - 0.15);

      const pillarGeo = new THREE.BoxGeometry(0.25, totalHeight, 0.25);
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(px, totalHeight / 2, pz);
      pillar.rotation.y = angle;
      scene.add(pillar);
    }
  }

  function setupLighting(scene, R, H, floor2Y) {
    const ambient = new THREE.AmbientLight(0x9a8a6e, 0.55);
    scene.add(ambient);
    window.__museumAmbient = ambient;

    const hemi = new THREE.HemisphereLight(0xfff1d0, 0x2a2014, 0.35);
    scene.add(hemi);

    ARTIFACTS_DATA.forEach((art) => {
      const lightDist = 1.6;
      const lightX = art.position.x - Math.sin(art.wallAngle) * lightDist;
      const lightZ = art.position.z + Math.cos(art.wallAngle) * lightDist;
      const lightY = art.baseY + H - 0.6;
      const targetY = art.baseY + CONFIG.playerHeight;

      const spot = new THREE.SpotLight(0xfff4d6, 1.3, 10, Math.PI / 7, 0.4, 1.5);
      spot.position.set(lightX, lightY, lightZ);
      spot.target.position.set(art.position.x, targetY, art.position.z);
      spot.castShadow = false;
      scene.add(spot);
      scene.add(spot.target);
      art.__spotLight = spot;
    });

    const centerLight1 = new THREE.PointLight(0xffe9c2, 0.6, R * 2, 2);
    centerLight1.position.set(0, H - 0.5, 0);
    scene.add(centerLight1);

    const centerLight2 = new THREE.PointLight(0xffe9c2, 0.5, R * 2, 2);
    centerLight2.position.set(0, floor2Y + H - 0.5, 0);
    scene.add(centerLight2);

    const stairLight = new THREE.PointLight(0xffe9c2, 0.5, 8, 2);
    const midY = floor2Y / 2;
    const stairLx = Math.sin(STAIR_CENTER_ANGLE) * (R - 1.5);
    const stairLz = -Math.cos(STAIR_CENTER_ANGLE) * (R - 1.5);
    stairLight.position.set(stairLx, midY + 1.5, stairLz);
    scene.add(stairLight);
  }

  function setAmbientIntensity(value) {
    if (window.__museumAmbient) window.__museumAmbient.intensity = value;
  }

  return {
    build: build,
    setAmbientIntensity: setAmbientIntensity,
  };
})();
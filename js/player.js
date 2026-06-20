// ============================================================
// PLAYER.JS - Kontrol pemain First Person: WASD movement, mouse
// look, collision dinding silinder, DAN dukungan 2 LANTAI: deteksi
// area tangga spiral (Y mengikuti kemiringan tangga) serta collision
// radius berbeda untuk lantai 1 (penuh) vs lantai 2 (ring/mezzanine
// dengan lubang void di tengah).
// ============================================================

const Player = (function () {
  let controls = null;
  let moveState = { forward: false, backward: false, left: false, right: false };
  let velocity = new THREE.Vector3();
  let currentFloor = 1;

  function init(camera, domElement) {
    controls = new THREE.PointerLockControls(camera, domElement);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return controls;
  }

  function onKeyDown(e) {
    switch (e.code) {
      case "KeyW": case "ArrowUp": moveState.forward = true; break;
      case "KeyS": case "ArrowDown": moveState.backward = true; break;
      case "KeyA": case "ArrowLeft": moveState.left = true; break;
      case "KeyD": case "ArrowRight": moveState.right = true; break;
    }
  }

  function onKeyUp(e) {
    switch (e.code) {
      case "KeyW": case "ArrowUp": moveState.forward = false; break;
      case "KeyS": case "ArrowDown": moveState.backward = false; break;
      case "KeyA": case "ArrowLeft": moveState.left = false; break;
      case "KeyD": case "ArrowRight": moveState.right = false; break;
    }
  }

  function angleDifference(a, b) {
    let diff = (a - b) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function getStairProgress(x, z) {
    const dist = Math.sqrt(x * x + z * z);
    const angle = Math.atan2(x, -z);

    const R = CONFIG.roomRadius;
    const stairRadius = R - CONFIG.stairWidth / 2 - 0.3;
    const radiusTolerance = CONFIG.stairWidth / 2 + 0.5;

    const diffAngle = angleDifference(angle, STAIR_CENTER_ANGLE);
    const halfSpan = CONFIG.stairAngleSpan / 2;

    const withinRadius = Math.abs(dist - stairRadius) <= radiusTolerance;
    const withinAngle = Math.abs(diffAngle) <= halfSpan;

    if (withinRadius && withinAngle) {
      const t = (diffAngle + halfSpan) / (halfSpan * 2);
      return THREE.MathUtils.clamp(t, 0, 1);
    }
    return null;
  }

  function update(deltaTime) {
    if (!controls || !controls.isLocked) return false;

    const damping = 10.0;
    velocity.x -= velocity.x * damping * deltaTime;
    velocity.z -= velocity.z * damping * deltaTime;

    const moveSpeed = CONFIG.walkSpeed;
    const dirZ = Number(moveState.forward) - Number(moveState.backward);
    const dirX = Number(moveState.right) - Number(moveState.left);
    const len = Math.sqrt(dirZ * dirZ + dirX * dirX) || 1;

    if (moveState.forward || moveState.backward) {
      velocity.z -= (dirZ / len) * moveSpeed * 10.0 * deltaTime;
    }
    if (moveState.left || moveState.right) {
      velocity.x -= (-dirX / len) * moveSpeed * 10.0 * deltaTime;
    }

    const object = controls.getObject();

    controls.moveRight(-velocity.x * deltaTime);
    controls.moveForward(-velocity.z * deltaTime);

    const stairProgress = getStairProgress(object.position.x, object.position.z);

    if (stairProgress !== null) {
      object.position.y = CONFIG.playerHeight + stairProgress * CONFIG.floor2BaseY;
      currentFloor = stairProgress > 0.5 ? 2 : 1;
      clampToOuterWall(object);
    } else {
      object.position.y = currentFloor === 2
        ? CONFIG.playerHeight + CONFIG.floor2BaseY
        : CONFIG.playerHeight;

      clampToOuterWall(object);

      if (currentFloor === 2) {
        clampAwayFromVoid(object);
      }
    }

    const isMoving = moveState.forward || moveState.backward || moveState.left || moveState.right;
    return isMoving;
  }

  function clampToOuterWall(object) {
    const maxRadius = CONFIG.roomRadius - 0.6;
    const distFromCenter = Math.sqrt(object.position.x * object.position.x + object.position.z * object.position.z);
    if (distFromCenter > maxRadius) {
      const scale = maxRadius / distFromCenter;
      object.position.x *= scale;
      object.position.z *= scale;
    }
  }

  function clampAwayFromVoid(object) {
    const minRadius = CONFIG.mezzanineInnerRadius + 0.4;
    const distFromCenter = Math.sqrt(object.position.x * object.position.x + object.position.z * object.position.z);
    if (distFromCenter < minRadius) {
      const scale = distFromCenter > 0.001 ? minRadius / distFromCenter : 1;
      object.position.x *= scale;
      object.position.z *= scale;
    }
  }

  function getPosition() {
    return controls ? controls.getObject().position : new THREE.Vector3();
  }

  function getYaw() {
    if (!controls) return 0;
    const dir = new THREE.Vector3();
    controls.getDirection(dir);
    return Math.atan2(dir.x, dir.z);
  }

  function getCurrentFloor() {
    return currentFloor;
  }

  function lock() {
    if (controls) controls.lock();
  }

  function isLocked() {
    return controls ? controls.isLocked : false;
  }

  return {
    init: init,
    update: update,
    getPosition: getPosition,
    getYaw: getYaw,
    getCurrentFloor: getCurrentFloor,
    lock: lock,
    isLocked: isLocked,
  };
})();
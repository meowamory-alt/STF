// Shared detailed dual-chamber fishtank PC showcase model
// Single source of truth used by both pc_builder_3d_preview.html and 3d_game.html / 3d_game_dev.html
// Loaded via classic <script src="./src/js/pc_model_3d.js"> so it works on both file:// and http://

(function (global) {
const PC_DIMS = {
  W: 1.54,
  H: 1.38,
  TRAY_Z: -0.36,
  GLASS_Z: 0.50,
  REAR_Z: -0.58,
  MID_Z: 0.08,
  SCALE: 0.8
};
PC_DIMS.D = PC_DIMS.GLASS_Z - PC_DIMS.TRAY_Z; // 0.86
PC_DIMS.TOTAL_D = PC_DIMS.GLASS_Z - PC_DIMS.REAR_Z; // 1.08
PC_DIMS.CASE_CZ = (PC_DIMS.GLASS_Z + PC_DIMS.REAR_Z) / 2; // -0.04

const ALL_FAN_BAYS = ['f0', 'f1', 'f2', 'r0', 'b0', 'b1', 'b2', 't0', 't1', 't2'];

function getCoolerSpec(id) {
  switch (id) {
    case 'cooler_stock':      return { kind: 'stock', rgb: false };
    case 'cooler_air_1':      return { kind: 'air', fans: 1, rgb: false };
    case 'cooler_air_2_rgb':  return { kind: 'air', fans: 2, rgb: true };
    case 'cooler_aio_1':      return { kind: 'aio', radTop: 1, rgb: false };
    case 'cooler_aio_2_rgb':  return { kind: 'aio', radTop: 2, rgb: true };
    case 'cooler_aio_3_rgb':  return { kind: 'aio', radTop: 3, rgb: true };
    default:                  return { kind: 'stock', rgb: false };
  }
}

function getBlockedTopBays(coolerId) {
  const col = getCoolerSpec(coolerId);
  if (col.kind !== 'aio') return new Set();
  const s = new Set();
  if (col.radTop >= 1) s.add('t0');
  if (col.radTop >= 2) s.add('t1');
  if (col.radTop >= 3) s.add('t2');
  return s;
}

function createShowcasePC(THREE, opts = {}) {
  const includeHeatBox = !!opts.includeHeatBox;

  // ---------------- PROCEDURAL TEXTURES ----------------
  function makeMoboTexture(tier) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    const isBudget = tier === 'mobo_budget';
    const isFlag = tier === 'mobo_flagship';

    g.fillStyle = isBudget ? '#114229' : (isFlag ? '#0c1018' : '#141a24');
    g.fillRect(0, 0, 512, 512);

    g.strokeStyle = isBudget ? 'rgba(74,222,128,0.16)' : (isFlag ? 'rgba(148,163,184,0.11)' : 'rgba(56,189,248,0.12)');
    g.lineWidth = 1.5;
    for (let i = 0; i < 42; i++) {
      const x0 = 40 + (i * 11) % 430;
      const y0 = 30 + (i * 37) % 440;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + 38, y0);
      g.lineTo(x0 + 56, y0 + (i % 2 ? 22 : -22));
      g.lineTo(x0 + 96, y0 + (i % 2 ? 22 : -22));
      g.stroke();
    }

    g.strokeStyle = isBudget ? 'rgba(134,239,172,0.28)' : 'rgba(100,116,139,0.28)';
    g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const oy = 95 + i * 13;
      g.beginPath(); g.moveTo(240, oy); g.lineTo(318, oy); g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const ox = 110 + i * 12;
      g.beginPath(); g.moveTo(ox, 235); g.lineTo(ox, 290); g.lineTo(ox + 16, 306); g.lineTo(ox + 16, 355); g.stroke();
    }

    if (!isBudget) {
      g.strokeStyle = isFlag ? 'rgba(34,211,238,0.22)' : 'rgba(56,189,248,0.18)';
      g.lineWidth = 6;
      g.beginPath(); g.moveTo(30, 480); g.lineTo(190, 320); g.stroke();
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(52, 492); g.lineTo(206, 338); g.stroke();
    }

    // Mounting standoff gold pads (real 3D screws are placed directly on top!)
    [[24,24],[256,24],[488,24],[24,256],[256,256],[488,256],[24,488],[256,488],[488,488]].forEach(([hx, hy]) => {
      g.fillStyle = '#ca8a04';
      g.beginPath(); g.arc(hx, hy, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#05070d';
      g.beginPath(); g.arc(hx, hy, 4, 0, Math.PI * 2); g.fill();
    });

    g.fillStyle = isBudget ? '#86efac' : '#94a3b8';
    g.font = 'bold 14px monospace';
    g.fillText(isFlag ? 'ATX // Z-FLAGSHIP RGB' : (isBudget ? 'MICRO-ATX ECO' : 'B650 GAMING ATX'), 260, 472);
    g.font = '10px monospace';
    g.fillText('PCIe 5.0 x16', 110, 322);
    g.fillText('M.2 GEN5', 148, 268);
    g.fillText('DDR5 DUAL-CH', 325, 58);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeRadFinTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#0a0d12'; g.fillRect(0, 0, 256, 64);
    for (let x = 0; x < 256; x += 4) {
      g.fillStyle = (x % 8 === 0) ? '#27303f' : '#181e29';
      g.fillRect(x, 0, 2, 64);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeAioLcdTexture() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#050814'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#1e293b'; g.lineWidth = 8;
    g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#38bdf8'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.arc(64, 64, 52, -Math.PI * 0.65, Math.PI * 0.65); g.stroke();
    g.fillStyle = '#e0f2fe'; g.font = 'bold 34px monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('42°', 64, 58);
    g.fillStyle = '#38bdf8'; g.font = 'bold 14px monospace';
    g.fillText('CPU TEMP', 64, 88);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeRearIoTexture() {
    const c = document.createElement('canvas'); c.width = 160; c.height = 384;
    const g = c.getContext('2d');
    g.fillStyle = '#181e28'; g.fillRect(0, 0, 160, 384);
    g.strokeStyle = '#334155'; g.lineWidth = 4; g.strokeRect(2, 2, 156, 380);
    g.fillStyle = '#334155'; g.fillRect(28, 22, 26, 20);
    g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(41, 32, 6, 0, Math.PI * 2); g.fill();
    const port = (x, y, w, h, col) => {
      g.fillStyle = '#05070b'; g.fillRect(x, y, w, h);
      g.strokeStyle = '#64748b'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
      g.fillStyle = col; g.fillRect(x + 3, y + h / 2 - 2, w - 6, 4);
    };
    port(24, 62, 46, 18, '#334155'); port(84, 62, 46, 18, '#334155');
    port(24, 92, 46, 18, '#3b82f6'); port(84, 92, 46, 18, '#3b82f6');
    port(24, 122, 46, 18, '#ef4444'); port(84, 122, 46, 18, '#ef4444');
    g.fillStyle = '#05070b'; g.fillRect(24, 156, 32, 12);
    g.strokeStyle = '#94a3b8'; g.strokeRect(24, 156, 32, 12);
    g.fillStyle = '#05070b'; g.fillRect(72, 152, 58, 20);
    g.strokeStyle = '#64748b'; g.strokeRect(72, 152, 58, 20);
    g.fillStyle = '#0f172a'; g.fillRect(24, 194, 52, 46);
    g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.strokeRect(24, 194, 52, 46);
    g.fillStyle = '#f59e0b'; g.fillRect(28, 198, 10, 6);
    g.fillStyle = '#22c55e'; g.fillRect(62, 198, 10, 6);
    port(90, 196, 44, 18, '#3b82f6');
    port(90, 222, 44, 18, '#3b82f6');
    const audioCols = ['#22c55e', '#3b82f6', '#ec4899', '#1e293b', '#f97316'];
    audioCols.forEach((col, i) => {
      const ax = 42 + (i % 3) * 38;
      const ay = 286 + Math.floor(i / 3) * 38;
      g.fillStyle = col; g.beginPath(); g.arc(ax, ay, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#05070b'; g.beginPath(); g.arc(ax, ay, 6, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = '#05070b'; g.fillRect(108, 314, 24, 22);
    g.strokeStyle = '#64748b'; g.lineWidth = 2; g.strokeRect(108, 314, 24, 22);
    g.fillStyle = '#94a3b8'; g.font = 'bold 11px monospace';
    g.fillText('BIOS', 62, 36);
    g.fillText('2.5G', 34, 256);
    g.fillText('AUDIO', 62, 364);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeMeshVentTexture(cols = 10, rows = 10) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#141a24'; g.fillRect(0, 0, 256, 256);
    const cw = 256 / cols, ch = 256 / rows;
    g.fillStyle = '#04060a';
    for (let r = 0; r < rows; r++) {
      for (let x = 0; x < cols; x++) {
        g.beginPath();
        g.arc((x + 0.5) * cw, (r + 0.5) * ch, Math.min(cw, ch) * 0.36, 0, Math.PI * 2);
        g.fill();
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const radFinTex = makeRadFinTexture();
  const aioLcdTex = makeAioLcdTexture();
  const rearIoTex = makeRearIoTexture();
  const meshVentTex = makeMeshVentTexture(12, 12);
  const psuVentTex = makeMeshVentTexture(14, 8);
  const moboTexCache = {};
  const getMoboTex = (tier) => (moboTexCache[tier] || (moboTexCache[tier] = makeMoboTexture(tier)));

  // ---------------- MATERIALS & HELPERS ----------------
  const caseMat = new THREE.MeshStandardMaterial({ color: '#0e1420', metalness: 0.62, roughness: 0.38 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.55, roughness: 0.36 });
  const silverMetalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({ color: '#161b24', metalness: 0.68, roughness: 0.32 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#10141a', roughness: 0.85, metalness: 0.05 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.9, roughness: 0.2 });
  const screwSlotMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  const phillipsScrewBatches = new Map();

  function addBox(w, h, d, mat, x, y, z, parent, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function addPhillipsScrew(x, y, z, parent, radius = 0.015, depth = 0.010) {
    let parentBatches = phillipsScrewBatches.get(parent);
    if (!parentBatches) {
      parentBatches = new Map();
      phillipsScrewBatches.set(parent, parentBatches);
    }
    const key = `${radius}:${depth}`;
    let batch = parentBatches.get(key);
    if (!batch) {
      batch = { parent, radius, depth, positions: [] };
      parentBatches.set(key, batch);
    }
    batch.positions.push([x, y, z]);
  }

  function flushPhillipsScrews() {
    for (const parentBatches of phillipsScrewBatches.values()) {
      for (const { parent, radius, depth, positions } of parentBatches.values()) {
        const headGeometry = new THREE.CylinderGeometry(radius, radius, depth, 14);
        headGeometry.rotateX(Math.PI / 2);
        const horizontalSlotGeometry = new THREE.BoxGeometry(radius * 1.25, radius * 0.26, 0.004);
        const verticalSlotGeometry = new THREE.BoxGeometry(radius * 0.26, radius * 1.25, 0.004);
        const heads = new THREE.InstancedMesh(headGeometry, silverMetalMat, positions.length);
        const horizontalSlots = new THREE.InstancedMesh(horizontalSlotGeometry, screwSlotMat, positions.length);
        const verticalSlots = new THREE.InstancedMesh(verticalSlotGeometry, screwSlotMat, positions.length);
        const transform = new THREE.Object3D();

        for (let i = 0; i < positions.length; i++) {
          const [x, y, z] = positions[i];
          transform.position.set(x, y, z);
          transform.updateMatrix();
          heads.setMatrixAt(i, transform.matrix);
          transform.position.z += depth / 2 + 0.001;
          transform.updateMatrix();
          horizontalSlots.setMatrixAt(i, transform.matrix);
          verticalSlots.setMatrixAt(i, transform.matrix);
        }

        heads.instanceMatrix.needsUpdate = true;
        horizontalSlots.instanceMatrix.needsUpdate = true;
        verticalSlots.instanceMatrix.needsUpdate = true;
        heads.computeBoundingSphere();
        horizontalSlots.computeBoundingSphere();
        verticalSlots.computeBoundingSphere();
        parent.add(heads, horizontalSlots, verticalSlots);
      }
    }
  }

  function addBraidedCable(points, colors, strands = 4, spacing = 0.012, radius = 0.007, spreadAxis = 'y', combAt = [], combMat = null, parent = null) {
    const colArr = Array.isArray(colors) ? colors : [colors];
    const offset = (strands - 1) * spacing * 0.5;
    const shift = (p, s) => {
      if (spreadAxis === 'x') return new THREE.Vector3(p[0] + s, p[1], p[2]);
      if (spreadAxis === 'z') return new THREE.Vector3(p[0], p[1], p[2] + s);
      return new THREE.Vector3(p[0], p[1] + s, p[2]);
    };
    for (let i = 0; i < strands; i++) {
      const s = i * spacing - offset;
      const mat = new THREE.MeshStandardMaterial({ color: colArr[i % colArr.length], roughness: 0.68, metalness: 0.14 });
      const curve = new THREE.CatmullRomCurve3(points.map(p => shift(p, s)));
      parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, radius, 7, false), mat));
    }
    if (combMat && combAt.length) {
      const centerCurve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
      const totalW = strands * spacing + radius * 1.4;
      combAt.forEach(u => {
        const pos = centerCurve.getPoint(u);
        const tan = centerCurve.getTangent(u).normalize();
        const comb = new THREE.Mesh(
          spreadAxis === 'x'
            ? new THREE.BoxGeometry(totalW, radius * 2.5, radius * 2.5)
            : (spreadAxis === 'z'
              ? new THREE.BoxGeometry(radius * 2.5, radius * 2.5, totalW)
              : new THREE.BoxGeometry(radius * 2.5, totalW, radius * 2.5)),
          combMat
        );
        comb.position.copy(pos);
        if (spreadAxis !== 'x') comb.lookAt(pos.clone().add(tan));
        parent.add(comb);
      });
    }
  }

  // ---------------- DUAL-CHAMBER FISHTANK SHELL ----------------
  const { W: PC_W, H: PC_H, D: PC_D, TRAY_Z, GLASS_Z, REAR_Z, TOTAL_D, CASE_CZ, MID_Z } = PC_DIMS;
  const pcGroup = new THREE.Group();
  pcGroup.rotation.y = -Math.PI / 2;
  pcGroup.scale.setScalar(PC_DIMS.SCALE || 0.8);

  const shellMeshes = [];
  const addCaseBox = (w, h, d, mat, x, y, z, cast = true, recv = true) => {
    const m = addBox(w, h, d, mat, x, y, z, pcGroup, cast, recv);
    shellMeshes.push(m);
    return m;
  };
  addCaseBox(PC_W, 0.06, TOTAL_D, caseMat, 0, PC_H / 2 - 0.03, CASE_CZ);
  addCaseBox(PC_W, 0.06, TOTAL_D, caseMat, 0, -PC_H / 2 + 0.03, CASE_CZ);
  addCaseBox(0.06, PC_H, TOTAL_D, caseMat, -PC_W / 2 + 0.03, 0, CASE_CZ);
  addCaseBox(0.042, PC_H, 0.26, caseMat, PC_W / 2 - 0.021, 0, -0.45);
  addCaseBox(0.022, PC_H, 0.022, caseMat, PC_W / 2 - 0.011, 0, GLASS_Z - 0.011);
  addCaseBox(PC_W - 0.10, PC_H - 0.10, 0.04, new THREE.MeshStandardMaterial({ color: '#0a0f18', roughness: 0.78, metalness: 0.15 }), 0, 0, TRAY_Z + 0.02);
  addCaseBox(PC_W - 0.04, PC_H - 0.06, 0.026, caseMat, 0, 0, REAR_Z + 0.013);
  // Subtle physical top-front RGB control button & LED ring
  const rgbBtnMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.35 });
  const rgbBtnLedMat = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
  const rgbBtnBase = addCaseBox(0.085, 0.018, 0.085, rgbBtnMat, PC_W / 2 - 0.14, PC_H / 2 + 0.008, GLASS_Z - 0.14, false, false);
  const rgbBtnRing = addBox(0.056, 0.020, 0.056, rgbBtnLedMat, PC_W / 2 - 0.14, PC_H / 2 + 0.009, GLASS_Z - 0.14, pcGroup, false, false);
  shellMeshes.push(rgbBtnRing);

  // Outward mesh grilles behind side-front intake fans (f0–f2) & PSU intake
  const sideFanMeshOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 1.12),
    new THREE.MeshStandardMaterial({ map: meshVentTex, roughness: 0.65, metalness: 0.3, side: THREE.DoubleSide })
  );
  sideFanMeshOuter.rotation.y = Math.PI;
  sideFanMeshOuter.position.set(0.56, 0, REAR_Z - 0.002);
  pcGroup.add(sideFanMeshOuter);
  shellMeshes.push(sideFanMeshOuter);
  addBox(0.41, 0.018, 0.014, darkAnodizedMat, 0.56,  0.568, REAR_Z - 0.004, pcGroup, false, false);
  addBox(0.41, 0.018, 0.014, darkAnodizedMat, 0.56, -0.568, REAR_Z - 0.004, pcGroup, false, false);
  addBox(0.018, 1.15, 0.014, darkAnodizedMat, 0.362, 0, REAR_Z - 0.004, pcGroup, false, false);
  addBox(0.018, 1.15, 0.014, darkAnodizedMat, 0.758, 0, REAR_Z - 0.004, pcGroup, false, false);

  const psuSideMeshOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.30),
    new THREE.MeshStandardMaterial({ map: psuVentTex, roughness: 0.65, metalness: 0.3, side: THREE.DoubleSide })
  );
  psuSideMeshOuter.rotation.y = Math.PI;
  psuSideMeshOuter.position.set(-0.48, -0.44, REAR_Z - 0.002);
  pcGroup.add(psuSideMeshOuter);
  shellMeshes.push(psuSideMeshOuter);

  // Small rubber wire pass-through holes
  const drawWireHole = (hx, hy, hw, hh) => {
    addBox(hw + 0.022, hh + 0.022, 0.048, rubberMat, hx, hy, TRAY_Z + 0.022, pcGroup, false, false);
    addBox(hw, hh, 0.052, new THREE.MeshBasicMaterial({ color: '#030508' }), hx, hy, TRAY_Z + 0.022, pcGroup, false, false);
  };
  drawWireHole(0.34,  0.18, 0.042, 0.14);
  drawWireHole(0.34, -0.06, 0.036, 0.08);
  drawWireHole(0.34, -0.455, 0.068, 0.044);
  drawWireHole(-0.45, 0.565, 0.092, 0.036);

  // Rear chamber 3D PSU block
  const PSU_POS = { x: -0.50, y: -0.45, z: -0.46 };
  addBox(0.42, 0.30, 0.18, darkAnodizedMat, PSU_POS.x, PSU_POS.y, PSU_POS.z, pcGroup);
  addBox(0.38, 0.24, 0.012, frameMat, PSU_POS.x, PSU_POS.y, PSU_POS.z + 0.094, pcGroup, false, false);

  // Rubber feet
  [[-0.58, -0.44], [-0.58, GLASS_Z - 0.12], [0.58, -0.44], [0.58, GLASS_Z - 0.12]].forEach(([fx, fz]) => {
    addBox(0.14, 0.04, 0.12, darkAnodizedMat, fx, -PC_H / 2 - 0.02, fz, pcGroup);
  });

  // Exterior rear panel (-X)
  const rearX = -PC_W / 2 - 0.002;
  const rearFanGrille = new THREE.Mesh(
    new THREE.CircleGeometry(0.175, 28),
    new THREE.MeshStandardMaterial({ map: meshVentTex, transparent: true, opacity: 0.72, roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide })
  );
  rearFanGrille.rotation.y = -Math.PI / 2;
  rearFanGrille.position.set(rearX - 0.002, 0.24, -0.02);
  pcGroup.add(rearFanGrille);

  const ioShield = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.44),
    new THREE.MeshStandardMaterial({ map: rearIoTex, roughness: 0.45, metalness: 0.5 })
  );
  ioShield.rotation.y = -Math.PI / 2;
  ioShield.position.set(rearX - 0.002, 0.24, -0.225);
  pcGroup.add(ioShield);

  const smaGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.024, 12);
  smaGeo.rotateZ(Math.PI / 2);
  [-0.028, 0.028].forEach(oz => {
    const sma = new THREE.Mesh(smaGeo, goldMat);
    sma.position.set(rearX - 0.012, 0.14, -0.225 + oz);
    pcGroup.add(sma);
  });

  addBox(0.016, 0.30, 0.18, darkAnodizedMat, rearX - 0.004, PSU_POS.y, PSU_POS.z, pcGroup, false, false);
  const psuGrille = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.15),
    new THREE.MeshStandardMaterial({ map: psuVentTex, roughness: 0.6, metalness: 0.45 })
  );
  psuGrille.rotation.y = -Math.PI / 2;
  psuGrille.position.set(rearX - 0.014, PSU_POS.y + 0.05, PSU_POS.z);
  pcGroup.add(psuGrille);

  addBox(0.018, 0.068, 0.054, rubberMat, rearX - 0.014, PSU_POS.y - 0.08, PSU_POS.z - 0.035, pcGroup, false, false);
  [[-0.014, -0.010], [0.014, -0.010], [0, 0.014]].forEach(([oy, oz]) => {
    addBox(0.020, 0.016, 0.007, silverMetalMat, rearX - 0.018, PSU_POS.y - 0.08 + oy, PSU_POS.z - 0.035 + oz, pcGroup, false, false);
  });
  addBox(0.018, 0.042, 0.026, new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 }), rearX - 0.014, PSU_POS.y - 0.08, PSU_POS.z + 0.042, pcGroup, false, false);

  [[-0.32, -0.535], [-0.32, -0.385], [-0.58, -0.535], [-0.58, -0.385]].forEach(([sy, sz]) => {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.016, 10), silverMetalMat);
    sc.rotation.z = Math.PI / 2; sc.position.set(rearX - 0.012, sy, sz); pcGroup.add(sc);
  });
  [[-0.56, GLASS_Z - 0.02], [0.56, GLASS_Z - 0.02], [-0.56, REAR_Z + 0.025], [0.56, REAR_Z + 0.025]].forEach(([ty, tz]) => {
    const ts = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.026, 12), silverMetalMat);
    ts.rotation.z = Math.PI / 2; ts.position.set(rearX - 0.012, ty, tz); pcGroup.add(ts);
  });

  // Optional thermal glow overlay for 3D game
  let heatGlowMat = null;
  if (includeHeatBox) {
    heatGlowMat = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0, depthWrite: false });
    pcGroup.add(new THREE.Mesh(new THREE.BoxGeometry(PC_W + 0.10, PC_H + 0.10, TOTAL_D + 0.10), heatGlowMat).translateZ(CASE_CZ));
  }

  // Dual tempered glass panels
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#cbd5e1', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide
  });
  const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(PC_W - 0.08, PC_H - 0.10), glassMat);
  sideGlass.position.set(0, 0, GLASS_Z - 0.005);
  pcGroup.add(sideGlass);
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(PC_D - 0.08, PC_H - 0.10), glassMat);
  frontGlass.rotation.y = Math.PI / 2;
  frontGlass.position.set(PC_W / 2 - 0.005, 0, (TRAY_Z + GLASS_Z) / 2);
  pcGroup.add(frontGlass);

  // Shadowless RGB lights (see LIGHTING_GUIDE.md — never enable castShadow on RGB lights)
  const underglowLight = new THREE.PointLight('#22d3ee', 0, 6.2, 1.30);
  underglowLight.castShadow = false;
  underglowLight.position.set(0.25, -PC_H / 2 + 0.10, GLASS_Z + 0.28);
  pcGroup.add(underglowLight);

  const chamberLight = new THREE.PointLight('#a855f7', 0, 4.5, 1.40);
  chamberLight.castShadow = false;
  chamberLight.position.set(0.08, 0.12, 0.22);
  pcGroup.add(chamberLight);

  const pcInternals = new THREE.Group();
  pcGroup.add(pcInternals);
  const spinningFans = [];
  const rgbMats = [];
  let hasUnderglow = false;

  // ---------------- FAN GEOMETRY ----------------
  const fanFrameCache = new Map();
  function getFanFrameGeo(size, depth) {
    const key = `${size.toFixed(3)}:${depth.toFixed(3)}`;
    if (!fanFrameCache.has(key)) {
      const half = size / 2;
      const r = size * 0.08;
      const boreR = size * 0.44;
      const s = new THREE.Shape();
      s.moveTo(-half + r, -half);
      s.lineTo(half - r, -half);
      s.quadraticCurveTo(half, -half, half, -half + r);
      s.lineTo(half, half - r);
      s.quadraticCurveTo(half, half, half - r, half);
      s.lineTo(-half + r, half);
      s.quadraticCurveTo(-half, half, -half, half - r);
      s.lineTo(-half, -half + r);
      s.quadraticCurveTo(-half, -half, -half + r, -half);
      const hole = new THREE.Path();
      hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
      s.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(s, {
        depth, bevelEnabled: true, bevelThickness: depth * 0.12, bevelSize: size * 0.015, bevelSegments: 2, curveSegments: 28
      });
      geo.translate(0, 0, -depth / 2);
      fanFrameCache.set(key, geo);
    }
    return fanFrameCache.get(key);
  }

  function addCaseFan(fx, fy, fz, size = 0.36, orient = 'side', isRgb = false, hideStruts = false) {
    const g = new THREE.Group();
    g.position.set(fx, fy, fz);
    const depth = size * 0.21;
    const boreR = size * 0.44;
    if (orient === 'rear') g.rotation.y = Math.PI / 2;
    else if (orient === 'horiz') g.rotation.x = Math.PI / 2;

    const shroudMat = new THREE.MeshStandardMaterial({ color: isRgb ? '#141922' : '#12161e', roughness: 0.44, metalness: 0.32 });
    g.add(new THREE.Mesh(getFanFrameGeo(size, depth), shroudMat));

    const padOff = size * 0.415;
    const padInstances = new THREE.InstancedMesh(
      new THREE.BoxGeometry(size * 0.11, size * 0.11, depth + 0.008),
      rubberMat,
      4
    );
    const fanPartTransform = new THREE.Object3D();
    const screwGeo = new THREE.CylinderGeometry(size * 0.022, size * 0.022, depth + 0.018, 10);
    screwGeo.rotateX(Math.PI / 2);
    const screwInstances = new THREE.InstancedMesh(screwGeo, silverMetalMat, 4);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx, sy], index) => {
      fanPartTransform.position.set(sx * padOff, sy * padOff, 0);
      fanPartTransform.updateMatrix();
      padInstances.setMatrixAt(index, fanPartTransform.matrix);
      screwInstances.setMatrixAt(index, fanPartTransform.matrix);
    });
    padInstances.instanceMatrix.needsUpdate = true;
    screwInstances.instanceMatrix.needsUpdate = true;
    padInstances.computeBoundingSphere();
    screwInstances.computeBoundingSphere();
    g.add(padInstances, screwInstances);

    if (isRgb) {
      const haloMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#22d3ee', emissiveIntensity: 1.45, roughness: 0.2 });
      rgbMats.push({ mat: haloMat, off: fx * 1.9 + fy * 2.4 });
      const ringGeo = new THREE.TorusGeometry(boreR * 0.99, size * 0.024, 10, 32);
      const ringInstances = new THREE.InstancedMesh(ringGeo, haloMat, 2);
      fanPartTransform.position.set(0, 0, depth * 0.42);
      fanPartTransform.updateMatrix();
      ringInstances.setMatrixAt(0, fanPartTransform.matrix);
      fanPartTransform.position.z = -depth * 0.42;
      fanPartTransform.updateMatrix();
      ringInstances.setMatrixAt(1, fanPartTransform.matrix);
      ringInstances.instanceMatrix.needsUpdate = true;
      ringInstances.computeBoundingSphere();
      g.add(ringInstances);
    }

    if (!hideStruts) {
      const strutInstances = new THREE.InstancedMesh(
        new THREE.BoxGeometry(boreR * 1.92, size * 0.032, size * 0.028),
        shroudMat,
        4
      );
      for (let i = 0; i < 4; i++) {
        fanPartTransform.position.set(0, 0, -depth * 0.34);
        fanPartTransform.rotation.z = (i * Math.PI) / 4;
        fanPartTransform.updateMatrix();
        strutInstances.setMatrixAt(i, fanPartTransform.matrix);
      }
      strutInstances.instanceMatrix.needsUpdate = true;
      strutInstances.computeBoundingSphere();
      g.add(strutInstances);
    }

    const hub = new THREE.Group();
    const bladeMat = isRgb
      ? new THREE.MeshStandardMaterial({ color: '#f1f5f9', emissive: '#22d3ee', emissiveIntensity: 0.85, roughness: 0.28, metalness: 0.05 })
      : new THREE.MeshStandardMaterial({ color: '#272f3b', roughness: 0.45, metalness: 0.35 });
    if (isRgb) rgbMats.push({ mat: bladeMat, off: fx * 1.9 + fy * 2.4 + 0.35 });

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(boreR * 0.30, boreR * 0.32, depth * 0.68, 20), shroudMat);
    rotor.rotation.x = Math.PI / 2; hub.add(rotor);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(boreR * 0.20, boreR * 0.20, depth * 0.72, 20), silverMetalMat);
    badge.rotation.x = Math.PI / 2; hub.add(badge);

    const bladeGeo = new THREE.BoxGeometry(size * 0.135, boreR * 0.67, size * 0.014);
    const bladeInstances = new THREE.InstancedMesh(bladeGeo, bladeMat, 9);
    const bladeHolderTransform = new THREE.Object3D();
    const bladeTransform = new THREE.Object3D();
    const bladeMatrix = new THREE.Matrix4();
    for (let b = 0; b < 9; b++) {
      bladeHolderTransform.rotation.z = (b / 9) * Math.PI * 2;
      bladeHolderTransform.updateMatrix();
      bladeTransform.position.set(size * 0.135 * 0.12, boreR * 0.59, 0);
      bladeTransform.rotation.set(0, 0.52, -0.22);
      bladeTransform.updateMatrix();
      bladeMatrix.multiplyMatrices(bladeHolderTransform.matrix, bladeTransform.matrix);
      bladeInstances.setMatrixAt(b, bladeMatrix);
    }
    bladeInstances.instanceMatrix.needsUpdate = true;
    bladeInstances.computeBoundingSphere();
    hub.add(bladeInstances);
    g.add(hub);

    spinningFans.push({ hub, speed: isRgb ? 9.0 : 7.0 });
    pcInternals.add(g);
  }

  // ---------------- REBUILD ----------------
  function rebuild(pb, fanMap = {}) {
    while (pcInternals.children.length) pcInternals.remove(pcInternals.children[0]);
    spinningFans.length = 0;
    rgbMats.length = 0;
    phillipsScrewBatches.clear();

    const col = getCoolerSpec(pb.cooler);
    const isBudget = pb.mobo === 'mobo_budget', isFlag = pb.mobo === 'mobo_flagship';

    // ---- MOTHERBOARD + 9 REAL 3D PHILLIPS STANDOFF SCREWS ----
    const mbX = -0.17, mbY = 0.01, mbZ = -0.285;
    const mbW = 1.00, mbH = 1.04;
    addBox(mbW, mbH, 0.026, new THREE.MeshStandardMaterial({ map: getMoboTex(pb.mobo), roughness: 0.58, metalness: 0.18 }), mbX, mbY, mbZ, pcInternals, false, true);
    [[24,24],[256,24],[488,24],[24,256],[256,256],[488,256],[24,488],[256,488],[488,488]].forEach(([px, py]) => {
      const sx = mbX + (px / 512 - 0.5) * mbW;
      const sy = mbY + (0.5 - py / 512) * mbH;
      addPhillipsScrew(sx, sy, mbZ + 0.016, pcInternals, 0.016, 0.009);
    });

    // Rear I/O Armor Shroud & shortened Top VRM Heatsink
    addBox(0.16, 0.44, 0.095, isBudget ? frameMat : darkAnodizedMat, mbX - 0.43, mbY + 0.27, mbZ + 0.055, pcInternals);
    addBox(0.34, 0.105, 0.085, darkAnodizedMat, mbX - 0.04, mbY + 0.44, mbZ + 0.05, pcInternals);
    const vrmFins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.08, 0.09), silverMetalMat, 5);
    const vrmFinTransform = new THREE.Object3D();
    for (let i = 0; i < 5; i++) {
      vrmFinTransform.position.set(mbX - 0.17 + i * 0.065, mbY + 0.44, mbZ + 0.055);
      vrmFinTransform.updateMatrix();
      vrmFins.setMatrixAt(i, vrmFinTransform.matrix);
    }
    vrmFins.instanceMatrix.needsUpdate = true;
    vrmFins.computeBoundingSphere();
    vrmFins.castShadow = false;
    vrmFins.receiveShadow = false;
    pcInternals.add(vrmFins);
    if (!isBudget) {
      const vrmLed = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: isFlag ? 1.5 : 0.9 });
      rgbMats.push({ mat: vrmLed, off: 0.6 });
      addBox(0.022, 0.34, 0.018, vrmLed, mbX - 0.43, mbY + 0.27, mbZ + 0.105, pcInternals, false, false);
      if (isFlag) addBox(0.24, 0.016, 0.018, vrmLed, mbX - 0.04, mbY + 0.44, mbZ + 0.095, pcInternals, false, false);
    }

    // VRM Chokes & Solid Capacitors
    const capGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.032, 10);
    capGeo.rotateX(Math.PI / 2);
    const chokeInstances = new THREE.InstancedMesh(new THREE.BoxGeometry(0.034, 0.034, 0.032), frameMat, 6);
    const capacitorInstances = new THREE.InstancedMesh(capGeo, silverMetalMat, 6);
    const chokeTransform = new THREE.Object3D();
    const capacitorTransform = new THREE.Object3D();
    for (let i = 0; i < 6; i++) {
      chokeTransform.position.set(mbX - 0.29, mbY + 0.34 - i * 0.055, mbZ + 0.026);
      chokeTransform.updateMatrix();
      chokeInstances.setMatrixAt(i, chokeTransform.matrix);
      capacitorTransform.position.set(mbX - 0.34, mbY + 0.34 - i * 0.055, mbZ + 0.025);
      capacitorTransform.updateMatrix();
      capacitorInstances.setMatrixAt(i, capacitorTransform.matrix);
    }
    chokeInstances.instanceMatrix.needsUpdate = true;
    capacitorInstances.instanceMatrix.needsUpdate = true;
    chokeInstances.computeBoundingSphere();
    capacitorInstances.computeBoundingSphere();
    chokeInstances.castShadow = false;
    chokeInstances.receiveShadow = false;
    pcInternals.add(chokeInstances, capacitorInstances);

    // 4x DIMM RAM Slots
    const dimmSlots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.028, 0.40, 0.034), darkAnodizedMat, 4);
    const dimmEnds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, 0.022, 0.042), frameMat, 8);
    const dimmSlotTransform = new THREE.Object3D();
    const dimmEndTransform = new THREE.Object3D();
    for (let s = 0; s < 4; s++) {
      const rx = mbX + 0.23 + s * 0.052;
      dimmSlotTransform.position.set(rx, mbY + 0.21, mbZ + 0.024);
      dimmSlotTransform.updateMatrix();
      dimmSlots.setMatrixAt(s, dimmSlotTransform.matrix);
      dimmEndTransform.position.set(rx, mbY + 0.42, mbZ + 0.028);
      dimmEndTransform.updateMatrix();
      dimmEnds.setMatrixAt(s * 2, dimmEndTransform.matrix);
      dimmEndTransform.position.y = mbY;
      dimmEndTransform.updateMatrix();
      dimmEnds.setMatrixAt(s * 2 + 1, dimmEndTransform.matrix);
    }
    dimmSlots.instanceMatrix.needsUpdate = true;
    dimmEnds.instanceMatrix.needsUpdate = true;
    dimmSlots.computeBoundingSphere();
    dimmEnds.computeBoundingSphere();
    dimmSlots.castShadow = false;
    dimmSlots.receiveShadow = false;
    dimmEnds.castShadow = false;
    dimmEnds.receiveShadow = false;
    pcInternals.add(dimmSlots, dimmEnds);

    // Reinforced PCIe x16 Slot + secondary slot
    addBox(0.46, 0.042, 0.04, silverMetalMat, mbX - 0.14, mbY - 0.23, mbZ + 0.026, pcInternals, false, false);
    addBox(0.42, 0.018, 0.044, new THREE.MeshBasicMaterial({ color: '#05070c' }), mbX - 0.14, mbY - 0.23, mbZ + 0.030, pcInternals, false, false);
    addBox(0.28, 0.028, 0.032, darkAnodizedMat, mbX - 0.22, mbY - 0.37, mbZ + 0.022, pcInternals, false, false);

    // Chipset Armor & CMOS battery
    addBox(0.28, 0.26, 0.055, darkAnodizedMat, mbX + 0.28, mbY - 0.33, mbZ + 0.036, pcInternals);
    addBox(0.22, 0.018, 0.06, silverMetalMat, mbX + 0.28, mbY - 0.28, mbZ + 0.038, pcInternals, false, false);
    if (isFlag) {
      const pchLed = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.4 });
      rgbMats.push({ mat: pchLed, off: 2.5 });
      addBox(0.14, 0.035, 0.016, pchLed, mbX + 0.28, mbY - 0.36, mbZ + 0.066, pcInternals, false, false);
    }
    const cmos = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 16), silverMetalMat);
    cmos.rotation.x = Math.PI / 2; cmos.position.set(mbX + 0.06, mbY - 0.38, mbZ + 0.018);
    pcInternals.add(cmos);

    // ---- POWER CABLES (all black braided) ----
    const psuColors = ['#151922', '#1d222d'];
    const psuStrands = pb.psu === 'psu_1000' ? 5 : (pb.psu === 'psu_750' ? 4 : 3);
    const combMat = pb.psu === 'psu_1000' ? darkAnodizedMat : (pb.psu === 'psu_750' ? rubberMat : null);

    // 24-pin ATX
    addBox(0.045, 0.21, 0.048, darkAnodizedMat, mbX + 0.455, mbY + 0.17, mbZ + 0.03, pcInternals, false, false);
    addBraidedCable([[mbX + 0.46, mbY + 0.17, mbZ + 0.056], [0.31, mbY + 0.17, mbZ + 0.064], [0.34, mbY + 0.17, -0.365], [0.24, 0.02, -0.45], [-0.36, -0.38, -0.46]], psuColors, psuStrands, 0.014, 0.0065, 'y', [0.16], combMat, pcInternals);

    // 8-pin EPS CPU (flush vertical facing +Z matching 24-pin ATX)
    const epsX = -0.45, epsY = mbY + 0.455, epsZ = mbZ + 0.013;
    const epsColors = ['#262d3a', '#1b202b'];
    addBox(0.104, 0.046, 0.032, darkAnodizedMat, epsX, epsY, epsZ + 0.016, pcInternals, false, false);
    addBox(0.092, 0.034, 0.008, new THREE.MeshBasicMaterial({ color: '#05070c' }), epsX, epsY, epsZ + 0.031, pcInternals, false, false);
    addBox(0.004, 0.034, 0.012, frameMat, epsX, epsY, epsZ + 0.032, pcInternals, false, false);
    addBox(0.094, 0.038, 0.034, rubberMat, epsX, epsY, epsZ + 0.048, pcInternals, false, false);
    addBox(0.018, 0.012, 0.018, silverMetalMat, epsX, epsY + 0.022, epsZ + 0.046, pcInternals, false, false);
    addBraidedCable([[epsX, epsY, epsZ + 0.062], [epsX, epsY + 0.022, epsZ + 0.082], [epsX, 0.548, epsZ + 0.040], [epsX, 0.565, -0.365]], epsColors, pb.psu === 'psu_1000' ? 4 : 3, 0.014, 0.0062, 'x', [0.35], combMat, pcInternals);
    addBraidedCable([[epsX, 0.565, -0.37], [epsX, 0.44, -0.44], [-0.52, -0.30, -0.46]], epsColors, pb.psu === 'psu_1000' ? 4 : 3, 0.013, 0.0058, 'x', [], null, pcInternals);

    // USB 3.0 front-panel cable
    addBox(0.038, 0.082, 0.036, darkAnodizedMat, mbX + 0.455, mbY - 0.07, mbZ + 0.028, pcInternals, false, false);
    addBraidedCable([[mbX + 0.46, mbY - 0.07, mbZ + 0.048], [0.31, mbY - 0.07, mbZ + 0.052], [0.34, mbY - 0.07, -0.365], [-0.36, -0.43, -0.46]], psuColors, 2, 0.012, 0.0055, 'y', [], null, pcInternals);

    // ---- RAM STICKS ----
    const ramSlots = pb.ram === 'ram_1x8' ? [1] : (pb.ram === 'ram_2x16' ? [1, 3] : [0, 1, 2, 3]);
    ramSlots.forEach((slotIdx, i) => {
      const isBudgetRam = pb.ram === 'ram_1x8';
      const isRgbRam = pb.ram === 'ram_4x16_rgb';
      const rx = mbX + 0.23 + slotIdx * 0.052;
      const ry = mbY + 0.21;
      const rz = mbZ + 0.026;
      if (isBudgetRam) {
        addBox(0.010, 0.36, 0.076, new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.65, metalness: 0.1 }), rx, ry, rz + 0.038, pcInternals, false, false);
        addBox(0.012, 0.34, 0.010, goldMat, rx, ry, rz + 0.005, pcInternals, false, false);
        const ramClips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.040, 0.026), rubberMat, 6);
        const ramClipTransform = new THREE.Object3D();
        for (let c = 0; c < 6; c++) {
          ramClipTransform.position.set(rx, ry - 0.13 + c * 0.052, rz + 0.042);
          ramClipTransform.updateMatrix();
          ramClips.setMatrixAt(c, ramClipTransform.matrix);
        }
        ramClips.instanceMatrix.needsUpdate = true;
        ramClips.computeBoundingSphere();
        ramClips.castShadow = false;
        ramClips.receiveShadow = false;
        pcInternals.add(ramClips);
      } else {
        addBox(0.008, 0.355, 0.078, new THREE.MeshStandardMaterial({ color: '#0b0e14', roughness: 0.6 }), rx, ry, rz + 0.039, pcInternals, false, false);
        const spMat = new THREE.MeshStandardMaterial({ color: isRgbRam ? '#181e29' : '#252c38', metalness: 0.78, roughness: 0.28 });
        addBox(0.009, 0.368, 0.086, spMat, rx - 0.0085, ry, rz + 0.043, pcInternals, false, false);
        addBox(0.009, 0.368, 0.086, spMat, rx + 0.0085, ry, rz + 0.043, pcInternals, false, false);
        [-0.08, 0.0, 0.08].forEach(gy => {
          addBox(0.028, 0.014, 0.012, silverMetalMat, rx, ry + gy, rz + 0.074, pcInternals, false, false);
        });
        if (isRgbRam) {
          const rMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#a855f7', emissiveIntensity: 1.55, roughness: 0.16 });
          rgbMats.push({ mat: rMat, off: i * 0.55 });
          addBox(0.026, 0.340, 0.022, rMat, rx, ry, rz + 0.095, pcInternals, false, false);
          addBox(0.028, 0.020, 0.024, darkAnodizedMat, rx, ry + 0.174, rz + 0.095, pcInternals, false, false);
          addBox(0.028, 0.020, 0.024, darkAnodizedMat, rx, ry - 0.174, rz + 0.095, pcInternals, false, false);
        } else {
          addBox(0.024, 0.364, 0.014, silverMetalMat, rx, ry, rz + 0.091, pcInternals, false, false);
        }
      }
    });

    // ---- SSD / M.2 NVMe STORAGE ----
    const m2X = mbX - 0.10, m2Y = mbY - 0.09, m2Z = mbZ + 0.013;
    addBox(0.028, 0.074, 0.024, darkAnodizedMat, m2X - 0.165, m2Y, m2Z + 0.012, pcInternals, false, false);
    addPhillipsScrew(m2X + 0.165, m2Y, m2Z + 0.022, pcInternals, 0.012, 0.008);

    if (pb.storage === 'stor_sata') {
      const ssdX = -0.02, ssdY = -0.18, ssdZ = TRAY_Z - 0.018;
      addBox(0.22, 0.30, 0.028, darkAnodizedMat, ssdX, ssdY, ssdZ, pcInternals);
      addBox(0.18, 0.16, 0.008, frameMat, ssdX, ssdY + 0.03, ssdZ - 0.016, pcInternals, false, false);
      addBox(0.12, 0.018, 0.010, silverMetalMat, ssdX, ssdY + 0.08, ssdZ - 0.017, pcInternals, false, false);
      addBraidedCable([[mbX + 0.44, mbY - 0.24, mbZ + 0.024], [0.34, -0.24, -0.24], [0.34, -0.24, -0.365], [0.09, -0.24, -0.38]], ['#1c212b'], 1, 0.01, 0.005, 'y', [], null, pcInternals);
    } else if (pb.storage === 'stor_nvme') {
      addBox(0.32, 0.068, 0.009, new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 }), m2X, m2Y, m2Z + 0.014, pcInternals, false, false);
      addBox(0.056, 0.050, 0.010, silverMetalMat, m2X - 0.095, m2Y, m2Z + 0.020, pcInternals, false, false);
      addBox(0.072, 0.054, 0.010, rubberMat, m2X + 0.005, m2Y, m2Z + 0.020, pcInternals, false, false);
      addBox(0.072, 0.054, 0.010, rubberMat, m2X + 0.095, m2Y, m2Z + 0.020, pcInternals, false, false);
      addBox(0.16, 0.042, 0.004, new THREE.MeshBasicMaterial({ color: '#38bdf8' }), m2X + 0.048, m2Y, m2Z + 0.026, pcInternals, false, false);
    } else {
      addBox(0.33, 0.074, 0.032, darkAnodizedMat, m2X, m2Y, m2Z + 0.022, pcInternals, false, false);
      [-0.026, 0.026].forEach(oy => {
        addBox(0.32, 0.010, 0.036, silverMetalMat, m2X, m2Y + oy, m2Z + 0.024, pcInternals, false, false);
      });
      const nMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', emissive: '#22d3ee', emissiveIntensity: 1.5, roughness: 0.18 });
      rgbMats.push({ mat: nMat, off: 2.1 });
      addBox(0.28, 0.018, 0.014, nMat, m2X, m2Y, m2Z + 0.041, pcInternals, false, false);
    }

    // ---- GPU (flush to rear PCIe wall, angled cable clear of mobo & bottom fans) ----
    if (pb.gpu !== 'gpu_none') {
      const isGMax = pb.gpu === 'gpu_flagship', isGDual = pb.gpu === 'gpu_dual';
      const gw = isGMax ? 1.00 : (isGDual ? 0.86 : 0.66);
      const gh = isGMax ? 0.19 : (isGDual ? 0.16 : 0.13);
      const gd = isGMax ? 0.34 : (isGDual ? 0.28 : 0.24);
      const gx = -PC_W / 2 + 0.06 + gw / 2, gy = mbY - 0.23, gz = mbZ + 0.04 + gd / 2;
      addBox(gw, gh, gd, darkAnodizedMat, gx, gy, gz, pcInternals);
      addBox(gw - 0.01, 0.016, gd - 0.01, new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.78, roughness: 0.28 }), gx, gy + gh / 2 + 0.008, gz, pcInternals, false, false);
      addBox(gw * 0.92, gh * 0.46, 0.014, new THREE.MeshStandardMaterial({ map: radFinTex, metalness: 0.75, roughness: 0.35 }), gx, gy - gh * 0.12, gz + gd / 2 + 0.002, pcInternals, false, false);
      const barM = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: isGMax ? '#22d3ee' : '#0284c7', emissiveIntensity: 1.6 });
      if (isGMax) rgbMats.push({ mat: barM, off: 3.1 });
      addBox(gw * 0.72, 0.026, 0.018, barM, gx, gy + gh * 0.24, gz + gd / 2 + 0.006, pcInternals, false, false);

      const pwrX = isGMax ? 0.10 : (isGDual ? -0.02 : -0.26);
      const pwrY = gy + 0.02;
      const pwrZ = gz + gd / 2;
      addBox(0.095, 0.038, 0.036, darkAnodizedMat, pwrX, pwrY, pwrZ + 0.012, pcInternals, false, false);
      addBraidedCable([[pwrX, pwrY, pwrZ + 0.026], [pwrX + 0.04, pwrY - 0.075, pwrZ + 0.056], [0.34, -0.435, 0.02], [0.34, -0.455, -0.18], [0.34, -0.455, -0.365]], psuColors, isGMax ? psuStrands : Math.min(3, psuStrands), 0.012, 0.0058, 'x', [0.24, 0.62], combMat, pcInternals);
      addBraidedCable([[0.34, -0.455, -0.37], [0.24, -0.455, -0.45], [-0.36, -0.46, -0.46]], psuColors, isGMax ? psuStrands : Math.min(3, psuStrands), 0.012, 0.0058, 'y', [], null, pcInternals);
    }

    // ---- CPU COOLERS ----
    const cx = mbX - 0.09, cy = mbY + 0.21, cz = mbZ + 0.03;
    if (col.kind === 'stock') {
      const hs = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.085, 24), silverMetalMat);
      hs.rotation.x = Math.PI / 2; hs.position.set(cx, cy, cz + 0.045); pcInternals.add(hs);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.018, 10, 24), darkAnodizedMat);
      rim.position.set(cx, cy, cz + 0.09); pcInternals.add(rim);
      const hub = new THREE.Group(); hub.position.set(cx, cy, cz + 0.092);
      const bladeInstances = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, 0.115, 0.012), frameMat, 7);
      const bladeHolderTransform = new THREE.Object3D();
      const bladeTransform = new THREE.Object3D();
      const bladeMatrix = new THREE.Matrix4();
      for (let b = 0; b < 7; b++) {
        bladeHolderTransform.rotation.z = (b / 7) * Math.PI * 2;
        bladeHolderTransform.updateMatrix();
        bladeTransform.position.set(0, 0.055, 0);
        bladeTransform.rotation.set(0, 0.45, 0);
        bladeTransform.updateMatrix();
        bladeMatrix.multiplyMatrices(bladeHolderTransform.matrix, bladeTransform.matrix);
        bladeInstances.setMatrixAt(b, bladeMatrix);
      }
      bladeInstances.instanceMatrix.needsUpdate = true;
      bladeInstances.computeBoundingSphere();
      bladeInstances.castShadow = false;
      bladeInstances.receiveShadow = false;
      hub.add(bladeInstances);
      pcInternals.add(hub);
      spinningFans.push({ hub, speed: 12 });
    } else if (col.kind === 'air') {
      const dual = col.fans === 2;
      const copperMat = new THREE.MeshStandardMaterial({ color: '#c87533', metalness: 0.88, roughness: 0.22 });
      const finMat = new THREE.MeshStandardMaterial({ map: radFinTex, metalness: 0.72, roughness: 0.34 });
      const fanSz = 0.28;
      const fanHalfT = (fanSz * 0.21) * 0.62;
      const towerZ = cz + 0.205;
      const towerD = 0.24;

      addBox(0.115, 0.115, 0.022, copperMat, cx, cy, cz + 0.011, pcInternals, false, false);
      addBox(0.132, 0.132, 0.020, darkAnodizedMat, cx, cy, cz + 0.032, pcInternals, false, false);
      [[-0.052, -0.052], [0.052, -0.052], [-0.052, 0.052], [0.052, 0.052]].forEach(([sx, sy]) => {
        addPhillipsScrew(cx + sx, cy + sy, cz + 0.044, pcInternals, 0.010, 0.008);
      });

      const addHeatpipe = (pts, capX, capY) => {
        const c = new THREE.CatmullRomCurve3(pts.map(([px, py, pz]) => new THREE.Vector3(px, py, pz)));
        pcInternals.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.0085, 8, false), copperMat));
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), copperMat);
        cap.position.set(capX, capY, towerZ + towerD / 2 + 0.008);
        pcInternals.add(cap);
      };

      if (!dual) {
        const tW = 0.14;
        addBox(tW, 0.30, towerD, finMat, cx, cy, towerZ, pcInternals);
        addBox(tW + 0.006, 0.306, 0.016, darkAnodizedMat, cx, cy, towerZ + towerD / 2 - 0.004, pcInternals, false, false);
        [-0.09, -0.03, 0.03, 0.09].forEach((oy, i) => {
          const baseOff = (i - 1.5) * 0.022;
          addHeatpipe([[cx, cy + baseOff, cz + 0.022], [cx - 0.032, cy + oy * 0.85, cz + 0.052], [cx - 0.032, cy + oy, towerZ - towerD / 2 + 0.01], [cx - 0.032, cy + oy, towerZ + towerD / 2]], cx - 0.032, cy + oy);
          addHeatpipe([[cx, cy + baseOff, cz + 0.022], [cx + 0.032, cy + oy * 0.85, cz + 0.052], [cx + 0.032, cy + oy, towerZ - towerD / 2 + 0.01], [cx + 0.032, cy + oy, towerZ + towerD / 2]], cx + 0.032, cy + oy);
        });
        addCaseFan(cx + tW / 2 + fanHalfT, cy, towerZ, fanSz, 'rear', !!col.rgb);
      } else {
        const tW = 0.105, halfTW = tW / 2;
        const leftX = cx - fanHalfT - halfTW;
        const rightX = cx + fanHalfT + halfTW;
        [leftX, rightX].forEach(tx => {
          addBox(tW, 0.30, towerD, finMat, tx, cy, towerZ, pcInternals);
          addBox(tW + 0.006, 0.306, 0.016, darkAnodizedMat, tx, cy, towerZ + towerD / 2 - 0.004, pcInternals, false, false);
        });
        [-0.095, -0.032, 0.032, 0.095].forEach((oy, i) => {
          const baseOff = (i - 1.5) * 0.022;
          addHeatpipe([[cx, cy + baseOff, cz + 0.022], [leftX * 0.5 + cx * 0.5, cy + oy * 0.72, cz + 0.038], [leftX, cy + oy, cz + 0.068], [leftX, cy + oy, towerZ + towerD / 2]], leftX, cy + oy);
          addHeatpipe([[cx, cy + baseOff, cz + 0.022], [rightX * 0.5 + cx * 0.5, cy + oy * 0.72, cz + 0.038], [rightX, cy + oy, cz + 0.068], [rightX, cy + oy, towerZ + towerD / 2]], rightX, cy + oy);
        });
        addCaseFan(cx, cy, towerZ, fanSz, 'rear', !!col.rgb);
        addCaseFan(rightX + halfTW + fanHalfT, cy, towerZ, fanSz, 'rear', !!col.rgb);
      }
    } else {
      const radCount = Math.max(1, Math.min(3, col.radTop || 3));
      const radW = radCount === 1 ? 0.39 : (radCount === 2 ? 0.78 : 1.18);
      const radX = -0.45 + (radCount - 1) * 0.195;
      const radMat = new THREE.MeshStandardMaterial({ map: radFinTex, metalness: 0.6, roughness: 0.42 });
      const radY = PC_H / 2 - 0.06 - 0.0375;
      addBox(radW, 0.075, 0.36, radMat, radX, radY, MID_Z, pcInternals);
      addBox(0.08, 0.082, 0.37, darkAnodizedMat, radX + radW / 2 - 0.04, radY, MID_Z, pcInternals);
      addBox(0.08, 0.082, 0.37, darkAnodizedMat, radX - radW / 2 + 0.04, radY, MID_Z, pcInternals);
      for (let i = 0; i < radCount; i++) addCaseFan(-0.45 + i * 0.39, radY - 0.0375 - 0.047, MID_Z, 0.36, 'horiz', !!col.rgb);

      const pbM = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.148, 0.125, 28), darkAnodizedMat);
      pbM.rotation.x = Math.PI / 2; pbM.position.set(cx, cy, cz + 0.068); pcInternals.add(pbM);
      const rM = new THREE.MeshStandardMaterial({ color: col.rgb ? '#22d3ee' : '#475569', emissive: col.rgb ? '#22d3ee' : '#000', emissiveIntensity: col.rgb ? 1.8 : 0 });
      if (col.rgb) rgbMats.push({ mat: rM, off: 0 });
      const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 12, 32), rM);
      ringM.position.set(cx, cy, cz + 0.132); pcInternals.add(ringM);
      if (pb.cooler === 'cooler_aio_3_rgb') {
        const lcd = new THREE.Mesh(new THREE.CircleGeometry(0.102, 28), new THREE.MeshBasicMaterial({ map: aioLcdTex }));
        lcd.position.set(cx, cy, cz + 0.133); pcInternals.add(lcd);
      }
      [-0.028, 0.028].forEach(off => {
        const fitA = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.034, 12), silverMetalMat);
        fitA.rotation.z = Math.PI / 2; fitA.position.set(cx + 0.14, cy + off, cz + 0.085); pcInternals.add(fitA);
        const radEndX = radX + radW / 2 - 0.05;
        const hc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cx + 0.155, cy + off, cz + 0.085),
          new THREE.Vector3(cx + 0.30, cy + 0.02 + off, -0.02 + off),
          new THREE.Vector3(Math.max(cx + 0.42, radEndX - 0.06), cy + 0.20 + off * 0.5, 0.06 + off * 0.5),
          new THREE.Vector3(radEndX, radY - 0.04, MID_Z + off * 1.3)
        ]);
        pcInternals.add(new THREE.Mesh(new THREE.TubeGeometry(hc, 20, 0.017, 8, false), new THREE.MeshStandardMaterial({ color: '#1b2230', roughness: 0.72, metalness: 0.22 })));
      });
    }

    // ---- REAR PCIe EXPANSION SLOTS ----
    const gpuSlots = pb.gpu === 'gpu_flagship' ? 3 : (pb.gpu === 'gpu_none' ? 0 : 2);
    const pcieX = -PC_W / 2 - 0.004;
    addBox(0.022, 0.44, 0.036, darkAnodizedMat, pcieX - 0.012, -0.22, -0.22, pcInternals, false, false);
    const pcieSlotGeometry = new THREE.BoxGeometry(0.018, 0.042, 0.24);
    const pcieSlotTransforms = new Map();
    const pcieSlotTransform = new THREE.Object3D();
    const pcieBlackMat = new THREE.MeshBasicMaterial({ color: '#05070c' });
    const pcieBlackTransforms = [];
    const pcieBlackTransform = new THREE.Object3D();
    for (let sl = 0; sl < 7; sl++) {
      const sy = -0.05 - sl * 0.054;
      const isGpuSlot = sl < gpuSlots;
      const slotMat = isGpuSlot ? silverMetalMat : darkAnodizedMat;
      let transforms = pcieSlotTransforms.get(slotMat);
      if (!transforms) {
        transforms = [];
        pcieSlotTransforms.set(slotMat, transforms);
      }
      pcieSlotTransform.position.set(pcieX - 0.006, sy, -0.08);
      pcieSlotTransform.updateMatrix();
      transforms.push(pcieSlotTransform.matrix.clone());
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 10), silverMetalMat);
      sc.rotation.z = Math.PI / 2; sc.position.set(pcieX - 0.024, sy, -0.22);
      pcInternals.add(sc);
      if (isGpuSlot && sl === 0) {
        [-0.14, -0.095, -0.05, -0.005].forEach((pz, pi) => {
          addBox(0.022, 0.018, pi === 3 ? 0.030 : 0.032, new THREE.MeshBasicMaterial({ color: '#04060a' }), pcieX - 0.009, sy, pz, pcInternals, false, false);
        });
      } else if (isGpuSlot) {
        for (let v = 0; v < 4; v++) {
          addBox(0.021, 0.020, 0.038, new THREE.MeshBasicMaterial({ color: '#06080d' }), pcieX - 0.008, sy, -0.15 + v * 0.052, pcInternals, false, false);
        }
      } else {
        pcieBlackTransform.position.set(pcieX - 0.007, sy, -0.08);
        pcieBlackTransform.updateMatrix();
        pcieBlackTransforms.push(pcieBlackTransform.matrix.clone());
      }
    }
    for (const [slotMat, transforms] of pcieSlotTransforms) {
      const slots = new THREE.InstancedMesh(pcieSlotGeometry, slotMat, transforms.length);
      for (let i = 0; i < transforms.length; i++) slots.setMatrixAt(i, transforms[i]);
      slots.instanceMatrix.needsUpdate = true;
      slots.computeBoundingSphere();
      slots.castShadow = false;
      slots.receiveShadow = false;
      pcInternals.add(slots);
    }
    if (pcieBlackTransforms.length) {
      const blackInserts = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.020, 0.010, 0.18),
        pcieBlackMat,
        pcieBlackTransforms.length
      );
      for (let i = 0; i < pcieBlackTransforms.length; i++) blackInserts.setMatrixAt(i, pcieBlackTransforms[i]);
      blackInserts.instanceMatrix.needsUpdate = true;
      blackInserts.computeBoundingSphere();
      blackInserts.castShadow = false;
      blackInserts.receiveShadow = false;
      pcInternals.add(blackInserts);
    }

    // ---- CASE FAN BAYS ----
    const fanSize = 0.36;
    const fanHalfThick = (fanSize * 0.21) * 0.62;
    const blocked = getBlockedTopBays(pb.cooler);
    const bayCoords = {
      f0: ['side',  0.56,  0.365, -0.32 + fanHalfThick],
      f1: ['side',  0.56,  0.00,  -0.32 + fanHalfThick],
      f2: ['side',  0.56, -0.365, -0.32 + fanHalfThick],
      r0: ['rear', -PC_W / 2 + 0.06 + fanHalfThick, 0.24, -0.02],
      b0: ['horiz', -0.45, -PC_H / 2 + 0.06 + fanHalfThick, MID_Z],
      b1: ['horiz', -0.06, -PC_H / 2 + 0.06 + fanHalfThick, MID_Z],
      b2: ['horiz',  0.33, -PC_H / 2 + 0.06 + fanHalfThick, MID_Z],
      t0: ['horiz', -0.45,  PC_H / 2 - 0.06 - fanHalfThick, MID_Z],
      t1: ['horiz', -0.06,  PC_H / 2 - 0.06 - fanHalfThick, MID_Z],
      t2: ['horiz',  0.33,  PC_H / 2 - 0.06 - fanHalfThick, MID_Z]
    };
    for (const [bayId, coords] of Object.entries(bayCoords)) {
      if (blocked.has(bayId)) continue;
      const ft = fanMap[bayId];
      if (!ft) continue;
      const [o, fx, fy, fz] = coords;
      addCaseFan(fx, fy, fz, fanSize, o, ft === 'rgb', bayId.startsWith('b'));
    }

    // ---- UPGRADABLE CASE RGB STRIPS ----
    const stripTier = pb.stripTier || (pb.strip ? 'dual' : 'none');
    hasUnderglow = stripTier === 'ambient';
    if (stripTier !== 'none') {
      const mkStripMat = (off) => {
        const m = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
        rgbMats.push({ mat: m, off });
        return m;
      };
      const glassZ = GLASS_Z - 0.042;
      const topY = PC_H / 2 - 0.068;
      const botY = -PC_H / 2 + 0.068;
      addBox(PC_W - 0.14, 0.018, 0.020, mkStripMat(0.2), 0, topY, glassZ, pcInternals, false, false);
      addBox(PC_W - 0.14, 0.018, 0.020, mkStripMat(1.6), 0, botY, glassZ, pcInternals, false, false);
      if (stripTier === 'perimeter' || stripTier === 'ambient') {
        addBox(0.018, PC_H - 0.15, 0.020, mkStripMat(0.9), -PC_W / 2 + 0.072, 0, glassZ, pcInternals, false, false);
        addBox(0.018, PC_H - 0.15, 0.020, mkStripMat(2.4),  PC_W / 2 - 0.032, 0, glassZ, pcInternals, false, false);
        addBox(0.020, 0.018, PC_D - 0.12, mkStripMat(3.1), PC_W / 2 - 0.032, topY, (TRAY_Z + GLASS_Z) / 2, pcInternals, false, false);
        addBox(0.020, 0.018, PC_D - 0.12, mkStripMat(3.8), PC_W / 2 - 0.032, botY, (TRAY_Z + GLASS_Z) / 2, pcInternals, false, false);
        addBox(0.014, PC_H - 0.24, 0.014, mkStripMat(4.4), 0.365, 0, -0.312, pcInternals, false, false);
      }
      if (stripTier === 'ambient') {
        addBox(PC_W - 0.36, 0.012, 0.022, mkStripMat(5.0), 0, -PC_H / 2 - 0.008, GLASS_Z - 0.11, pcInternals, false, false);
        addBox(PC_W - 0.36, 0.012, 0.022, mkStripMat(5.6), 0, -PC_H / 2 - 0.008, REAR_Z + 0.14, pcInternals, false, false);
      }
    }
    flushPhillipsScrews();
  }

  function setGlassVisible(visible) {
    sideGlass.visible = !!visible;
    frontGlass.visible = !!visible;
  }

  function updateAnimation(dt, t, pcOn = true, rgbMode = 'wave', rgbColors = null, rgbOpts = null) {
    const palette = rgbColors || {
      cyan: '#22d3ee', purple: '#a855f7', red: '#ef4444', white: '#fde68a',
      warm: '#f59e0b', peach: '#fb7185', green: '#10b981', blue: '#3b82f6'
    };
    const brightness = (rgbOpts && typeof rgbOpts.brightness === 'number')
      ? Math.max(0, Math.min(1, rgbOpts.brightness)) : 1.0;
    const isRgbActive = pcOn && rgbMode !== 'off' && brightness > 0.005;
    if (pcOn) {
      for (const f of spinningFans) f.hub.rotation.z += dt * f.speed;
    }

    const dualA = new THREE.Color((rgbOpts && rgbOpts.dualA) || '#22d3ee');
    const dualB = new THREE.Color((rgbOpts && rgbOpts.dualB) || '#a855f7');
    const breathWave = 0.52 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.0));
    const emberWave = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 5.2 + Math.sin(t * 2.3)));
    const tmpCol = new THREE.Color();
    const tmpEm = new THREE.Color();

    const evalRgbColor = (offset, outCol) => {
      if (rgbMode === 'wave') {
        const hue = ((t * 0.22 + offset * 0.14) % 1 + 1) % 1;
        outCol.setHSL(hue, 0.86, 0.54);
      } else if (rgbMode === 'breathe') {
        outCol.copy(dualA).lerp(dualB, 0.5 + 0.5 * Math.sin(t * 0.75));
      } else if (rgbMode === 'dual') {
        const mix = 0.5 + 0.5 * Math.sin(offset * 1.15 + t * 0.9);
        outCol.copy(dualA).lerp(dualB, mix);
      } else if (rgbMode === 'ember') {
        const h = 0.035 + 0.04 * (0.5 + 0.5 * Math.sin(t * 2.7 + offset));
        outCol.setHSL(h, 0.92, 0.50);
      } else {
        const hex = palette[rgbMode] || (String(rgbMode).startsWith('#') ? rgbMode : '#22d3ee');
        outCol.set(hex);
      }
      return outCol;
    };

    const modeGain = rgbMode === 'breathe' ? breathWave : (rgbMode === 'ember' ? emberWave : 1.0);
    const effBright = isRgbActive ? (brightness * modeGain) : 0;

    for (const r of rgbMats) {
      if (!isRgbActive) {
        r.mat.color.set('#1e293b');
        if (r.mat.emissive) r.mat.emissive.set('#000000');
      } else {
        evalRgbColor(r.off || 0, tmpCol);
        r.mat.color.copy(tmpCol).multiplyScalar(0.32 + 0.68 * effBright);
        if (r.mat.emissive) {
          tmpEm.copy(tmpCol).multiplyScalar(effBright * 0.85);
          r.mat.emissive.copy(tmpEm);
        }
      }
    }

    if (rgbBtnLedMat) {
      if (!isRgbActive) {
        rgbBtnLedMat.color.set('#0f172a');
      } else {
        evalRgbColor(0, tmpCol);
        rgbBtnLedMat.color.copy(tmpCol).multiplyScalar(0.45 + 0.55 * effBright);
      }
    }

    const hasAnyRgb = rgbMats.length > 0;
    if (hasAnyRgb && isRgbActive) {
      const rgbFactor = Math.min(1.0, 0.38 + (rgbMats.length / 18) * 0.62);
      const ambientBoost = hasUnderglow ? 1.15 : 1.0;
      chamberLight.intensity = (3.8 * rgbFactor) * ambientBoost * effBright;
      underglowLight.intensity = (4.2 * rgbFactor) * ambientBoost * effBright;
      chamberLight.color.copy(evalRgbColor(0.8, tmpCol));
      underglowLight.color.copy(evalRgbColor(3.6, tmpEm));
    } else {
      chamberLight.intensity = 0;
      underglowLight.intensity = 0;
    }
  }

  return {
    group: pcGroup,
    shellMeshes,
    sideGlass,
    frontGlass,
    heatGlowMat,
    spinningFans,
    rgbMats,
    chamberLight,
    underglowLight,
    rgbBtnLedMat,
    rebuild,
    setGlassVisible,
    updateAnimation,
    dims: PC_DIMS
  };
}

global.PC_MODEL_3D = { PC_DIMS, ALL_FAN_BAYS, getCoolerSpec, getBlockedTopBays, createShowcasePC };
})(window);

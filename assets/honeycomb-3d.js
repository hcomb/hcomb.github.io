/*! Honeycomb Structures — interactive 3D core (ES module) */
(async () => {
  const mount = document.querySelector("[data-honeycomb-3d]");
  if (!mount) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let THREE, OrbitControls;
  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    ({ OrbitControls } = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js"));
  } catch (e) {
    console.warn("3D honeycomb: failed to load Three.js", e);
    mount.classList.add("is-fallback");
    mount.textContent = document.documentElement.lang === "uk"
      ? "3D-перегляд тимчасово недоступний."
      : "3D preview is temporarily unavailable.";
    return;
  }

  const width = () => mount.clientWidth || 480;
  const height = () => mount.clientHeight || 420;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width() / height(), 0.1, 200);
  camera.position.set(6.2, 5.4, 8.5);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    console.warn("3D honeycomb: WebGL is unavailable", e);
    mount.classList.add("is-fallback");
    mount.textContent = document.documentElement.lang === "uk"
      ? "3D-перегляд недоступний у цьому браузері."
      : "3D preview is unavailable in this browser.";
    return;
  }
  const isSmallScreen = window.matchMedia("(max-width: 600px)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.15 : 1.5));
  renderer.setSize(width(), height(), false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);
  Object.assign(renderer.domElement.style, {
    display: "block", width: "100%", height: "100%", touchAction: "none",
  });
  renderer.domElement.setAttribute("aria-label", "Interactive 3D honeycomb model");

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffe0c0, 1.15);
  key.position.set(6, 10, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x88aaff, 0.35);
  fill.position.set(-5, 2, -4);
  scene.add(fill);
  const rim = new THREE.PointLight(0xff8a3d, 1.2, 40);
  rim.position.set(-2, 3, 6);
  scene.add(rim);

  const cellMat = new THREE.MeshStandardMaterial({
    color: 0x2a2a2a, metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xf07824, transparent: true, opacity: 0.85,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xf07824, metalness: 0.6, roughness: 0.25,
    emissive: 0xf07824, emissiveIntensity: 0.15,
  });

  const group = new THREE.Group();
  scene.add(group);

  const R = 0.42, depth = 1.15, gap = 0.02;
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = Math.cos(a) * (R - gap * 0.5);
    const y = Math.sin(a) * (R - gap * 0.5);
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const extrude = { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 };

  const positions = [{ q: 0, r: 0 }];
  for (let ring = 1; ring <= 3; ring++) {
    let q = ring, r = 0;
    const dirs = [[-1, 1], [-1, 0], [0, -1], [1, -1], [1, 0], [0, 1]];
    for (let d = 0; d < 6; d++) {
      for (let step = 0; step < ring; step++) {
        positions.push({ q, r });
        q += dirs[d][0];
        r += dirs[d][1];
      }
    }
  }

  const cells = [];
  const sqrt3 = Math.sqrt(3);
  // Every honeycomb cell has the same shape: build shared geometry once
  // instead of rebuilding identical vertex buffers for each of the 37 cells.
  const cellGeometry = new THREE.ExtrudeGeometry(shape, extrude);
  cellGeometry.rotateX(-Math.PI / 2);
  cellGeometry.translate(0, depth / 2, 0);
  const cellEdges = new THREE.EdgesGeometry(cellGeometry, 25);
  positions.forEach(({ q, r }) => {
    const x = R * sqrt3 * (q + r / 2);
    const z = R * 1.5 * r;
    const isCenter = q === 0 && r === 0;
    const mesh = new THREE.Mesh(cellGeometry, isCenter ? accentMat : cellMat);
    mesh.position.set(x, 0, z);
    group.add(mesh);
    const line = new THREE.LineSegments(cellEdges, edgeMat);
    line.position.copy(mesh.position);
    group.add(line);
    cells.push({ mesh, line, phase: Math.hypot(q, r) * 0.15 + Math.random() * 0.05 });
  });

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(5.5, 48),
    new THREE.MeshBasicMaterial({ color: 0xf07824, transparent: true, opacity: 0.06, side: THREE.DoubleSide })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  group.add(floor);

  group.rotation.x = 0.35;
  group.rotation.y = -0.45;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reduceMotion;
  controls.dampingFactor = 0.08;
  controls.minDistance = 5;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 0.6, 0);
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 0.65;
  controls.update();

  const hint = document.createElement("div");
  hint.className = "hc3d-hint";
  hint.innerHTML = '<span data-uk="\u041f\u0435\u0440\u0435\u0442\u0440\u044f\u0433\u043d\u0456\u0442\u044c, \u0449\u043e\u0431 \u043e\u0431\u0435\u0440\u0442\u0430\u0442\u0438" data-en="Drag to rotate">\u041f\u0435\u0440\u0435\u0442\u0440\u044f\u0433\u043d\u0456\u0442\u044c, \u0449\u043e\u0431 \u043e\u0431\u0435\u0440\u0442\u0430\u0442\u0438</span>';
  mount.appendChild(hint);
  let hintTimer = setTimeout(() => hint.classList.add("is-hidden"), 4500);
  renderer.domElement.addEventListener("pointerdown", () => {
    hint.classList.add("is-hidden");
    clearTimeout(hintTimer);
  }, { once: true });

  let idleTimer;
  controls.addEventListener("start", () => {
    controls.autoRotate = false;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (!reduceMotion) controls.autoRotate = true; }, 3500);
  });

  let raf = 0, t0 = performance.now(), t = 0, lastFrame = 0;
  let inViewport = true;
  const canRender = () => !document.hidden && inViewport;
  function stopLoop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  function startLoop() {
    if (!reduceMotion && !raf && canRender()) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (!canRender()) return;
    // Cap rendering at 30 fps: the model remains smooth while using less CPU/GPU.
    const targetFps = window.matchMedia("(max-width: 600px)").matches ? 24 : 30;
    if (now - lastFrame < 1000 / targetFps) {
      startLoop();
      return;
    }
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    t += dt;
    if (!reduceMotion) {
      cells.forEach((c) => {
        const bob = Math.sin(t * 1.1 + c.phase * 8) * 0.04;
        c.mesh.position.y = bob;
        c.line.position.y = bob;
      });
      rim.intensity = 1.05 + Math.sin(t * 1.4) * 0.2;
    }
    controls.update();
    renderer.render(scene, camera);
    lastFrame = now;
    startLoop();
  }
  renderer.render(scene, camera);
  startLoop();
  if (reduceMotion) {
    controls.addEventListener("change", () => renderer.render(scene, camera));
  }

  const onResize = () => {
    const w = width(), h = height();
    const mobileDpr = window.matchMedia("(max-width: 600px)").matches ? 1.15 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileDpr));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (reduceMotion || !canRender()) renderer.render(scene, camera);
  };
  if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(mount);
  else window.addEventListener("resize", onResize, { passive: true });

  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      inViewport = entries.some((entry) => entry.isIntersecting);
      if (inViewport) {
        t0 = performance.now();
        startLoop();
      } else {
        stopLoop();
      }
    }, { threshold: 0.01 });
    visibilityObserver.observe(mount);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopLoop();
    else {
      t0 = performance.now();
      startLoop();
    }
  });

  mount.classList.add("is-ready");
})();

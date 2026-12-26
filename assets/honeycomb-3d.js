/*! Honeycomb Structures — interactive 3D core */
(() => {
  const mount = document.querySelector("[data-honeycomb-3d]");
  if (!mount) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const loadScript = (src) => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });

  const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
  const CONTROLS_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/js/controls/OrbitControls.js";

  async function boot() {
    try {
      if (!window.THREE) await loadScript(THREE_URL);
      if (!window.THREE.OrbitControls) await loadScript(CONTROLS_URL);
    } catch (e) {
      console.warn("3D honeycomb: failed to load Three.js", e);
      mount.classList.add("is-fallback");
      return;
    }
    init(window.THREE);
  }

  function hexShape(THREE, R) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const x = Math.cos(a) * R;
      const y = Math.sin(a) * R;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }

  function init(THREE) {
    const width = () => mount.clientWidth || 480;
    const height = () => mount.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width() / height(), 0.1, 200);
    camera.position.set(6.2, 5.4, 8.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width(), height(), false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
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
      color: 0x2a2a2a,
      metalness: 0.85,
      roughness: 0.32,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xf07824,
      transparent: true,
      opacity: 0.85,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xf07824,
      metalness: 0.6,
      roughness: 0.25,
      emissive: 0xf07824,
      emissiveIntensity: 0.15,
    });

    const group = new THREE.Group();
    scene.add(group);

    const R = 0.42;
    const depth = 1.15;
    const gap = 0.02;
    const shape = hexShape(THREE, R - gap * 0.5);
    const extrude = {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 1,
    };

    const cells = [];
    const rings = 3;
    const positions = [{ q: 0, r: 0 }];
    for (let ring = 1; ring <= rings; ring++) {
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

    const sqrt3 = Math.sqrt(3);
    positions.forEach(({ q, r }) => {
      const x = R * sqrt3 * (q + r / 2);
      const z = R * 1.5 * r;
      const isCenter = q === 0 && r === 0;
      const geo = new THREE.ExtrudeGeometry(shape, extrude);
      geo.rotateX(-Math.PI / 2);
      geo.translate(0, depth / 2, 0);
      const mesh = new THREE.Mesh(geo, isCenter ? accentMat : cellMat);
      mesh.position.set(x, 0, z);
      group.add(mesh);

      const edges = new THREE.EdgesGeometry(geo, 25);
      const line = new THREE.LineSegments(edges, edgeMat);
      line.position.copy(mesh.position);
      group.add(line);

      cells.push({ mesh, line, phase: Math.hypot(q, r) * 0.15 + Math.random() * 0.05 });
    });

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(5.5, 48),
      new THREE.MeshBasicMaterial({
        color: 0xf07824,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    group.add(floor);

    group.rotation.x = 0.35;
    group.rotation.y = -0.45;

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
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
    hint.innerHTML = '<span data-uk="Перетягніть, щоб обертати" data-en="Drag to rotate">Перетягніть, щоб обертати</span>';
    mount.appendChild(hint);
    let hintTimer = setTimeout(() => hint.classList.add("is-hidden"), 4500);
    const hideHint = () => { hint.classList.add("is-hidden"); clearTimeout(hintTimer); };
    renderer.domElement.addEventListener("pointerdown", hideHint, { once: true });

    let idleTimer;
    const onInteract = () => {
      controls.autoRotate = false;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (!reduceMotion) controls.autoRotate = true;
      }, 3500);
    };
    controls.addEventListener("start", onInteract);

    let raf = 0;
    let t0 = performance.now();
    const clock = { t: 0 };

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      clock.t += dt;

      if (!reduceMotion) {
        cells.forEach((c) => {
          const bob = Math.sin(clock.t * 1.1 + c.phase * 8) * 0.04;
          c.mesh.position.y = bob;
          c.line.position.y = bob;
        });
        rim.intensity = 1.05 + Math.sin(clock.t * 1.4) * 0.2;
      }

      controls.update();
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    const onResize = () => {
      const w = width();
      const h = height();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    if ("ResizeObserver" in window) {
      new ResizeObserver(onResize).observe(mount);
    } else {
      window.addEventListener("resize", onResize, { passive: true });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else {
        t0 = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });

    mount.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

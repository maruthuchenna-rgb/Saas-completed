/**
 * STACKLY — 3D Hero Engine
 * Three.js particle universe + mouse parallax + typed text + counters
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────
     1. THREE.JS PARTICLE UNIVERSE + GEOMETRY
  ───────────────────────────────────────────────────────── */
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 5);

  /* ── Particle star field ── */
  const PARTICLE_COUNT = 1800;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors    = new Float32Array(PARTICLE_COUNT * 3);
  const sizes     = new Float32Array(PARTICLE_COUNT);

  const palette = [
    new THREE.Color(0x4F7DF3),
    new THREE.Color(0x6C63FF),
    new THREE.Color(0x00D2FF),
    new THREE.Color(0xffffff),
    new THREE.Color(0x00C896),
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 28;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = Math.random() * 2.4 + 0.4;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  pGeo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const pMat = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ── Connecting lines between nearby particles ── */
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x4F7DF3,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const linePositions = [];
  const threshold = 3.5;
  for (let i = 0; i < 300; i++) {
    const ai = Math.floor(Math.random() * PARTICLE_COUNT);
    const bi = Math.floor(Math.random() * PARTICLE_COUNT);
    const ax = positions[ai * 3], ay = positions[ai * 3 + 1], az = positions[ai * 3 + 2];
    const bx = positions[bi * 3], by = positions[bi * 3 + 1], bz = positions[bi * 3 + 2];
    const dist = Math.sqrt((bx-ax)**2+(by-ay)**2+(bz-az)**2);
    if (dist < threshold) {
      linePositions.push(ax,ay,az, bx,by,bz);
    }
  }
  if (linePositions.length > 0) {
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePositions), 3));
    scene.add(new THREE.LineSegments(lGeo, lineMat));
  }

  /* ── Floating wireframe geometries ── */
  function addWire(geo, color, pos, rot, scale) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.setScalar(scale);
    scene.add(mesh);
    return mesh;
  }

  const wireMeshes = [];
  wireMeshes.push(addWire(new THREE.IcosahedronGeometry(1.4, 1), 0x4F7DF3, [-3, 1.2, -3], [0.4, 0.2, 0], 1));
  wireMeshes.push(addWire(new THREE.OctahedronGeometry(1.1, 0), 0x6C63FF, [3.5, -0.8, -4], [0.2, 0.5, 0.1], 1));
  wireMeshes.push(addWire(new THREE.TorusGeometry(1.0, 0.3, 12, 60), 0x00D2FF, [0.5, -2.2, -5], [1.0, 0.3, 0], 0.9));
  wireMeshes.push(addWire(new THREE.TetrahedronGeometry(0.9, 0), 0x00C896, [-4, -1.5, -3.5], [0.3, 0.7, 0], 1));
  wireMeshes.push(addWire(new THREE.DodecahedronGeometry(0.8, 0), 0xFFCC44, [4, 2, -5], [0.1, 0.4, 0.2], 1));

  /* ── Ambient ring ── */
  const ringGeo = new THREE.RingGeometry(2.5, 2.6, 80);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x4F7DF3,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 3;
  ring.position.set(1, 0, -3);
  scene.add(ring);

  /* ── Mouse tracking ── */
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  document.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ── Resize handler ── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ── Animation loop ── */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth mouse lerp
    mouse.x += (mouse.targetX - mouse.x) * 0.04;
    mouse.y += (mouse.targetY - mouse.y) * 0.04;

    // Rotate particle field — very slow, cinematic
    particles.rotation.y = t * 0.018;
    particles.rotation.x = Math.sin(t * 0.009) * 0.06;

    // Camera gentle sway
    camera.position.x = mouse.x * 0.3;
    camera.position.y = -mouse.y * 0.2;
    camera.lookAt(0, 0, 0);

    // Rotate wireframes individually
    wireMeshes.forEach((m, i) => {
      const speed = 0.006 + i * 0.002;
      const dir   = i % 2 === 0 ? 1 : -1;
      m.rotation.x += speed * dir;
      m.rotation.y += speed * 1.3 * dir;
      m.position.y += Math.sin(t * 0.3 + i * 1.2) * 0.001;
    });

    // Pulse ring
    ring.rotation.z = t * 0.04;
    ring.material.opacity = 0.04 + Math.sin(t * 0.6) * 0.02;

    renderer.render(scene, camera);
  }

  animate();

  /* ─────────────────────────────────────────────────────────
     2. MOUSE PARALLAX ON FLOATING CARDS
  ───────────────────────────────────────────────────────── */
  const cardsScene = document.getElementById('cards-scene');
  if (cardsScene) {
    const hcards = cardsScene.querySelectorAll('.hcard');
    let rx = 0, ry = 0;

    document.addEventListener('mousemove', (e) => {
      const rect = cardsScene.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      ry = ((e.clientX - cx) / (window.innerWidth  / 2)) * 8;
      rx = ((e.clientY - cy) / (window.innerHeight / 2)) * -5;
    });

    document.addEventListener('mouseleave', () => { rx = 0; ry = 0; });

    let prx = 0, pry = 0;
    function parallaxLoop() {
      prx += (rx - prx) * 0.06;
      pry += (ry - pry) * 0.06;

      cardsScene.style.transform = `rotateX(${prx}deg) rotateY(${pry}deg)`;

      hcards.forEach(card => {
        const depth = parseFloat(card.dataset.depth || 0);
        const tx = pry * depth * 12;
        const ty = prx * depth * -12;
        card.style.cssText += `--px:${tx}px;--py:${ty}px;`;
        // Apply additional translation preserving existing animation
        card.style.marginLeft = tx + 'px';
        card.style.marginTop  = ty + 'px';
      });

      requestAnimationFrame(parallaxLoop);
    }
    parallaxLoop();
  }

  /* ─────────────────────────────────────────────────────────
     3. TYPED TEXT ANIMATION
  ───────────────────────────────────────────────────────── */
  const typedEl = document.getElementById('typed-word');
  if (typedEl) {
    const words = ['Business', 'Startup', 'Enterprise', 'Team', 'Platform'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let delay = 140;

    function typeStep() {
      const current = words[wordIndex];
      if (isDeleting) {
        charIndex--;
        typedEl.textContent = current.substring(0, charIndex);
        delay = 60;
        if (charIndex === 0) {
          isDeleting = false;
          wordIndex  = (wordIndex + 1) % words.length;
          delay = 420;
        }
      } else {
        charIndex++;
        typedEl.textContent = current.substring(0, charIndex);
        delay = 130;
        if (charIndex === current.length) {
          isDeleting = true;
          delay = 1800;
        }
      }
      setTimeout(typeStep, delay);
    }

    setTimeout(typeStep, 1200);
  }

  /* ─────────────────────────────────────────────────────────
     4. ANIMATED STAT COUNTERS
  ───────────────────────────────────────────────────────── */
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const isFloat = !Number.isInteger(target);
    const duration = 2200;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutExpo(progress);
      const current = target * eased;
      el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const statEls = document.querySelectorAll('.stat-num[data-count]');
  if (statEls.length > 0) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    statEls.forEach(el => io.observe(el));
  }

  /* ─────────────────────────────────────────────────────────
     5. HERO ENTRY ANIMATIONS (staggered)
  ───────────────────────────────────────────────────────── */
  const heroLeft = document.querySelector('.hero-left');
  if (heroLeft) {
    const children = Array.from(heroLeft.children);
    children.forEach((child, i) => {
      child.style.opacity = '0';
      child.style.transform = 'translateY(30px)';
      child.style.transition = `opacity 0.8s ${i * 0.12}s cubic-bezier(.16,1,.3,1), transform 0.8s ${i * 0.12}s cubic-bezier(.16,1,.3,1)`;
    });

    // Trigger after brief delay
    setTimeout(() => {
      children.forEach(child => {
        child.style.opacity = '1';
        child.style.transform = 'translateY(0)';
      });
    }, 200);
  }

})();

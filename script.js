/* ============================================================
   Dilrukshan Portfolio — Space, Starship & Molecular Lab Engine
   ============================================================ */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motionPaused = prefersReduced;

  document.addEventListener('DOMContentLoaded', function () {
    initScrollProgressFallback();
    initHeader();
    initMobileNav();
    initLightbox();
    initScrollReveals();

    var spaceCtrl = initSpaceScene();
    var labCtrl = initReactionLab();

    initMotionToggle(spaceCtrl, labCtrl);
  });

  /* ----------------------------------------------------------
     Scroll Progress Fallback (native CSS handles modern browsers)
  ---------------------------------------------------------- */
  function initScrollProgressFallback() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()')) return;

    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + pct + ')';
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ----------------------------------------------------------
     Header & Mobile Navigation
  ---------------------------------------------------------- */
  function initHeader() {
    var header = document.getElementById('site-header');
    if (!header) return;

    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    var toggle = document.getElementById('mobile-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ----------------------------------------------------------
     Native <dialog> Lightbox
  ---------------------------------------------------------- */
  function initLightbox() {
    var dialog = document.getElementById('lightbox');
    var img = document.getElementById('lightbox-img');
    var closeBtn = document.getElementById('lightbox-close');
    if (!dialog || !img) return;

    document.querySelectorAll('[data-lightbox-src]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        img.src = trigger.getAttribute('data-lightbox-src') || '';
        img.alt = trigger.getAttribute('data-lightbox-alt') || 'Archive image';
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dialog.close();
      });
    }

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) {
        dialog.close();
      }
    });
  }

  /* ----------------------------------------------------------
     GSAP Scroll Reveals
  ---------------------------------------------------------- */
  function initScrollReveals() {
    if (prefersReduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  }

  /* ----------------------------------------------------------
     Motion Pause / Resume Control
  ---------------------------------------------------------- */
  function initMotionToggle(spaceCtrl, labCtrl) {
    var btn = document.getElementById('motion-toggle');
    if (!btn) return;

    function syncLabel() {
      var icon = btn.querySelector('i');
      if (icon) {
        icon.className = motionPaused ? 'ph ph-play' : 'ph ph-pause';
      }
      btn.setAttribute('aria-label', motionPaused ? 'Resume background motion' : 'Pause background motion');
    }

    syncLabel();

    btn.addEventListener('click', function () {
      motionPaused = !motionPaused;
      syncLabel();
      if (spaceCtrl && spaceCtrl.setPaused) spaceCtrl.setPaused(motionPaused);
      if (labCtrl && labCtrl.setPaused) labCtrl.setPaused(motionPaused);
    });
  }

  /* ----------------------------------------------------------
     3D Space & Starship Scene (Three.js)
  ---------------------------------------------------------- */
  function initSpaceScene() {
    var canvas = document.getElementById('space-canvas');
    if (!canvas || typeof THREE === 'undefined') return null;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 1.2, 22);

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lighting
    var sunLight = new THREE.DirectionalLight(0xf8fafc, 1.9);
    sunLight.position.set(16, 10, 18);
    scene.add(sunLight);

    var rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-14, -6, -10);
    scene.add(rimLight);

    scene.add(new THREE.AmbientLight(0x1e293b, 0.9));

    // Starfield
    var starCount = 1600;
    var starPos = new Float32Array(starCount * 3);
    for (var i = 0; i < starCount; i++) {
      var v = new THREE.Vector3(
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
        Math.random() * 2 - 1
      ).normalize().multiplyScalar(45 + Math.random() * 140);
      starPos[i * 3] = v.x;
      starPos[i * 3 + 1] = v.y;
      starPos[i * 3 + 2] = v.z;
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    var starMat = new THREE.PointsMaterial({
      color: 0xdbeafe,
      size: 0.42,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    var stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Planet Earth
    var planetGroup = new THREE.Group();
    planetGroup.position.set(7.5, -3.2, -6);
    scene.add(planetGroup);

    var texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');
    var TEX_BASE = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/';

    var earthMat = new THREE.MeshPhongMaterial({
      color: 0x1e3a5f,
      specular: 0x38bdf8,
      shininess: 18
    });
    var earth = new THREE.Mesh(new THREE.SphereGeometry(5.6, 64, 64), earthMat);
    planetGroup.add(earth);

    texLoader.load(TEX_BASE + 'earth_atmos_2048.jpg', function (tex) {
      earthMat.map = tex;
      earthMat.color.set(0xffffff);
      earthMat.needsUpdate = true;
    });

    // Atmosphere Fresnel Glow
    var atmos = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 48, 48),
      new THREE.ShaderMaterial({
        vertexShader: [
          'varying vec3 vNormal;',
          'void main() {',
          '  vNormal = normalize(normalMatrix * normal);',
          '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
          '}'
        ].join('\n'),
        fragmentShader: [
          'varying vec3 vNormal;',
          'void main() {',
          '  float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);',
          '  gl_FragColor = vec4(0.22, 0.74, 0.97, 1.0) * intensity;',
          '}'
        ].join('\n'),
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      })
    );
    atmos.scale.setScalar(1.16);
    planetGroup.add(atmos);

    // Moon
    var moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshPhongMaterial({ color: 0x94a3b8, shininess: 4 })
    );
    moon.position.set(-11, 5.5, -14);
    scene.add(moon);

    // Realistic ISS-Class Orbital Space Station
    var stationGroup = new THREE.Group();
    stationGroup.position.set(-1.5, 0.2, 2.5);
    stationGroup.rotation.set(0.18, -0.3, 0.08);
    scene.add(stationGroup);

    var hullWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.45,
      roughness: 0.35
    });
    var trussMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.85,
      roughness: 0.3
    });
    var goldFoilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.22
    });
    var solarMat = new THREE.MeshStandardMaterial({
      color: 0x0c4a6e,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      metalness: 0.75,
      roughness: 0.18
    });
    var radiatorMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.2,
      roughness: 0.45
    });

    // 1. Main Integrated Truss Structure (Port-to-Starboard Backbone)
    var mainTruss = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.28, 0.28), trussMat);
    stationGroup.add(mainTruss);

    // Truss structural ribs
    for (var t = -5.2; t <= 5.2; t += 1.3) {
      var rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.42), goldFoilMat);
      rib.position.x = t;
      stationGroup.add(rib);
    }

    // 2. Pressurized Habitation & Lab Spine (Zvezda -> Unity -> Destiny -> Harmony)
    var spineGroup = new THREE.Group();
    stationGroup.add(spineGroup);

    var mainModule = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.6, 24), hullWhiteMat);
    mainModule.rotation.x = Math.PI * 0.5;
    spineGroup.add(mainModule);

    var aftModule = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.8, 24), goldFoilMat);
    aftModule.rotation.x = Math.PI * 0.5;
    aftModule.position.z = -3.1;
    spineGroup.add(aftModule);

    var fwdNode = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 24), hullWhiteMat);
    fwdNode.rotation.x = Math.PI * 0.5;
    fwdNode.position.z = 2.6;
    spineGroup.add(fwdNode);

    // Side-docked Research Labs (Columbus & Kibo)
    var labPort = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.9, 20), hullWhiteMat);
    labPort.rotation.z = Math.PI * 0.5;
    labPort.position.set(-1.35, 0, 1.6);
    spineGroup.add(labPort);

    var labStarboard = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 2.2, 20), hullWhiteMat);
    labStarboard.rotation.z = Math.PI * 0.5;
    labStarboard.position.set(1.5, 0, 1.6);
    spineGroup.add(labStarboard);

    // Cupola Observation Dome
    var cupola = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.4, metalness: 0.9, roughness: 0.1 })
    );
    cupola.position.set(0, -0.44, 0.6);
    cupola.rotation.x = Math.PI;
    spineGroup.add(cupola);

    // 3. 8 Large Double-Sided Solar Array Wings (4 Port, 4 Starboard)
    var solarPositionsX = [-5.0, -3.7, 3.7, 5.0];
    solarPositionsX.forEach(function (px) {
      var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 8), trussMat);
      stationGroup.add(mast);
      mast.position.x = px;

      var wingTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.1, 0.04), solarMat);
      wingTop.position.set(px, 1.3, 0);
      var wingBot = wingTop.clone();
      wingBot.position.y = -1.3;
      stationGroup.add(wingTop, wingBot);
    });

    // 4. Thermal Radiator Panels (Perpendicular)
    [-1.9, 1.9].forEach(function (rx) {
      var rad = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 2.2), radiatorMat);
      rad.position.set(rx, 0.55, -0.9);
      stationGroup.add(rad);
    });

    // 5. Communications Dish & Antenna
    var dish = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 16, 1, true), hullWhiteMat);
    dish.position.set(0, 0.72, -1.2);
    dish.rotation.x = -0.5;
    stationGroup.add(dish);

    // Keep habRing reference for subtle station roll
    var habRing = spineGroup;

    // Clickable 3D GitHub Project Pods Orbiting the Space Station
    var PROJECT_PODS = [
      { name: 'instagramAutomation', stack: 'TypeScript · AI', color: 0x38bdf8 },
      { name: 'mosaic', stack: 'Python · Visuals', color: 0xff6347 },
      { name: 'livemosaic', stack: 'TypeScript · Web', color: 0x22c55e },
      { name: 'imagetopdf', stack: 'JavaScript · Bot', color: 0x38bdf8 },
      { name: 'instagramAnalysis', stack: 'JavaScript · Analytics', color: 0xff6347 },
      { name: 'book', stack: 'Astro · Library', color: 0x22c55e },
      { name: 'LearnShinhala', stack: 'TypeScript · EdTech', color: 0x38bdf8 },
      { name: 'Humanizer', stack: 'Python · NLP', color: 0xff6347 },
      { name: 'classautomate', stack: 'TypeScript · Tools', color: 0x22c55e },
      { name: 'portfolio', stack: 'Web · 3D Space', color: 0x38bdf8 },
      { name: 'qaPassyn', stack: 'HTML · QA', color: 0xff6347 },
      { name: 'paueandtalk', stack: 'HTML · Web', color: 0x22c55e },
      { name: 'Inslpassyn', stack: 'HTML · Web', color: 0x38bdf8 },
      { name: 'n8n', stack: 'Automation · Workflows', color: 0xff6347 },
      { name: 'learnpython', stack: 'Python · Practice', color: 0x22c55e },
      { name: 'learnjavascript', stack: 'JavaScript · Practice', color: 0x38bdf8 }
    ];

    var podMeshes = [];
    var podGroup = new THREE.Group();
    stationGroup.add(podGroup);

    PROJECT_PODS.forEach(function (proj, idx) {
      var angle = (idx / PROJECT_PODS.length) * Math.PI * 2;
      var radius = 4.6 + (idx % 3) * 0.85;
      var yOffset = ((idx % 4) - 1.5) * 0.75;

      var podMat = new THREE.MeshStandardMaterial({
        color: proj.color,
        emissive: proj.color,
        emissiveIntensity: 0.55,
        metalness: 0.4,
        roughness: 0.25
      });

      var pod = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 1), podMat);
      pod.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      pod.userData = {
        name: proj.name,
        stack: proj.stack,
        url: 'https://github.com/Dilrukshan7/' + proj.name,
        baseEmissive: 0.55
      };
      podGroup.add(pod);
      podMeshes.push(pod);
    });

    // Procedural Starship Spacecraft
    var starship = new THREE.Group();
    starship.position.set(3.4, 0.4, 5.5);
    starship.rotation.set(0.18, -0.55, -0.35);
    scene.add(starship);

    var steelMat = new THREE.MeshStandardMaterial({
      color: 0xdbe4f0,
      metalness: 0.85,
      roughness: 0.22
    });
    var heatshieldMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.25,
      roughness: 0.75
    });
    var flapMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.35
    });

    // Main Cylindrical Hull
    var hull = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 3.4, 32), steelMat);
    starship.add(hull);

    // Heatshield Belly Strip
    var shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.59, 0.59, 3.3, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
      heatshieldMat
    );
    starship.add(shield);

    // Nosecone
    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.45, 32), steelMat);
    nose.position.y = 2.42;
    starship.add(nose);

    // Aft Flaps
    var aftFlapGeo = new THREE.BoxGeometry(0.75, 1.1, 0.06);
    var aftL = new THREE.Mesh(aftFlapGeo, flapMat);
    aftL.position.set(-0.78, -1.05, 0);
    aftL.rotation.z = 0.2;
    var aftR = aftL.clone();
    aftR.position.x = 0.78;
    aftR.rotation.z = -0.2;
    starship.add(aftL, aftR);

    // Forward Flaps
    var fwdFlapGeo = new THREE.BoxGeometry(0.42, 0.68, 0.05);
    var fwdL = new THREE.Mesh(fwdFlapGeo, flapMat);
    fwdL.position.set(-0.56, 1.85, 0);
    fwdL.rotation.z = 0.35;
    var fwdR = fwdL.clone();
    fwdR.position.x = 0.56;
    fwdR.rotation.z = -0.35;
    starship.add(fwdL, fwdR);

    // Raptor Engine Cluster & Plasma Plume
    var plumeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    var corePlumeMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    var plumeGroup = new THREE.Group();
    plumeGroup.position.y = -1.75;
    starship.add(plumeGroup);

    var outerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.1, 24), plumeMat);
    outerPlume.rotation.x = Math.PI;
    outerPlume.position.y = -1.0;

    var innerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.35, 16), corePlumeMat);
    innerPlume.rotation.x = Math.PI;
    innerPlume.position.y = -0.65;

    plumeGroup.add(outerPlume, innerPlume);

    // Interactive State & Raycasting
    var pointerX = 0;
    var pointerY = 0;
    var burnEnergy = 0;
    var camMode = 'station';
    var orbitYaw = 0;
    var orbitPitch = 0;
    var isDragging = false;
    var dragStartX = 0;
    var dragStartY = 0;
    var hoveredPod = null;

    var raycaster = new THREE.Raycaster();
    var pointerNDC = new THREE.Vector2();
    var tooltip = document.getElementById('pod-tooltip');

    var hudAlt = document.getElementById('hud-altitude');
    var hudVel = document.getElementById('hud-velocity');
    var hudPhase = document.getElementById('hud-flight-phase');

    function isInteractiveUI(target) {
      return Boolean(target && target.closest && target.closest('a, button, input, textarea, select, .lab-shell, .contact-panel, .telemetry-hud, .mission-card, .site-header, dialog'));
    }

    window.addEventListener('pointerdown', function (e) {
      if (isInteractiveUI(e.target)) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    });

    window.addEventListener('pointerup', function () {
      isDragging = false;
    });

    window.addEventListener('pointermove', function (e) {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;

      if (isDragging) {
        orbitYaw += (e.clientX - dragStartX) * 0.005;
        orbitPitch = Math.max(-0.6, Math.min(0.6, orbitPitch + (e.clientY - dragStartY) * 0.004));
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      }

      if (isInteractiveUI(e.target)) {
        if (tooltip) tooltip.hidden = true;
        document.body.style.cursor = '';
        hoveredPod = null;
        return;
      }

      pointerNDC.x = pointerX;
      pointerNDC.y = -pointerY;
      raycaster.setFromCamera(pointerNDC, camera);
      var hits = raycaster.intersectObjects(podMeshes, false);

      if (hits.length > 0) {
        var hit = hits[0].object;
        if (hoveredPod && hoveredPod !== hit) {
          hoveredPod.scale.setScalar(1);
        }
        hoveredPod = hit;
        hoveredPod.scale.setScalar(1.45);
        document.body.style.cursor = 'pointer';
        if (tooltip) {
          tooltip.hidden = false;
          tooltip.style.left = e.clientX + 'px';
          tooltip.style.top = e.clientY + 'px';
          tooltip.innerHTML = '<strong>' + hit.userData.name + '</strong><span>' + hit.userData.stack + ' · Click to open GitHub</span>';
        }
      } else {
        if (hoveredPod) {
          hoveredPod.scale.setScalar(1);
          hoveredPod = null;
        }
        document.body.style.cursor = '';
        if (tooltip) tooltip.hidden = true;
      }
    }, { passive: true });

    window.addEventListener('click', function (e) {
      if (isInteractiveUI(e.target)) return;
      if (hoveredPod && hoveredPod.userData && hoveredPod.userData.url) {
        window.open(hoveredPod.userData.url, '_blank', 'noopener,noreferrer');
      }
    });

    function triggerBurn() {
      burnEnergy = 1.0;
    }

    var igniteBtn = document.getElementById('ignite-btn');
    if (igniteBtn) {
      igniteBtn.addEventListener('click', triggerBurn);
    }

    document.querySelectorAll('[data-cam]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-cam]').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        camMode = btn.getAttribute('data-cam') || 'cruise';
      });
    });

    window.addEventListener('resize', function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    var clock = new THREE.Clock();
    var targetCamPos = new THREE.Vector3(0, 1.2, 22);
    var targetLook = new THREE.Vector3(0, 0, 0);
    var currentLook = new THREE.Vector3(0, 0, 0);

    function animate() {
      requestAnimationFrame(animate);

      var dt = Math.min(clock.getDelta(), 0.05);
      var elapsed = clock.getElapsedTime();

      if (!motionPaused) {
        earth.rotation.y += dt * 0.06;
        stars.rotation.y += dt * (0.012 + burnEnergy * 0.14);
        moon.position.x = -11 + Math.sin(elapsed * 0.08) * 1.4;
        habRing.rotation.z += dt * 0.25;
        podGroup.rotation.y += dt * 0.14;
      }

      // Decay burn
      if (burnEnergy > 0) {
        burnEnergy = Math.max(0, burnEnergy - dt * 0.42);
      }

      // Scroll-linked orbital trajectory
      var scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var scrollPct = Math.min(1, Math.max(0, window.scrollY / scrollMax));

      var shipBaseX = 2.8 - scrollPct * 4.2 + pointerX * 0.7;
      var shipBaseY = 0.4 + Math.sin(elapsed * 1.4) * 0.18 - scrollPct * 1.1 - pointerY * 0.45;
      var shipBaseZ = 5.5 + burnEnergy * 1.4;

      starship.position.lerp(new THREE.Vector3(shipBaseX, shipBaseY, shipBaseZ), 0.08);
      starship.rotation.z = -0.35 - scrollPct * 0.45 + pointerX * 0.12;
      starship.rotation.x = 0.18 + pointerY * 0.12;

      // Raptor plume flicker & surge
      var flicker = 0.9 + Math.sin(elapsed * 32) * 0.1;
      var plumeScale = (1 + burnEnergy * 1.65) * flicker;
      plumeGroup.scale.set(1 + burnEnergy * 0.35, plumeScale, 1 + burnEnergy * 0.35);
      plumeMat.opacity = 0.65 + burnEnergy * 0.35;

      // Camera Mode
      if (camMode === 'starship') {
        targetCamPos.set(starship.position.x - 3.6, starship.position.y + 1.1, starship.position.z + 7.2);
        targetLook.copy(starship.position);
      } else if (camMode === 'planet') {
        targetCamPos.set(4.5, 0.2, 13.5);
        targetLook.copy(planetGroup.position);
      } else {
        var camDist = 20;
        targetCamPos.set(
          Math.sin(orbitYaw + pointerX * 0.12) * camDist,
          1.4 + orbitPitch * 8 - pointerY * 0.5,
          Math.cos(orbitYaw + pointerX * 0.12) * camDist
        );
        targetLook.copy(stationGroup.position);
      }

      camera.position.lerp(targetCamPos, 0.06);
      currentLook.lerp(targetLook, 0.06);
      camera.lookAt(currentLook);

      // Update Telemetry HUD
      if (hudAlt && hudVel && hudPhase) {
        var alt = 408.4 + scrollPct * 145 + burnEnergy * 28.5;
        var vel = 7.66 + burnEnergy * 2.42;
        hudAlt.textContent = alt.toFixed(1) + ' km';
        hudVel.textContent = vel.toFixed(2) + ' km/s';
        hudPhase.textContent = burnEnergy > 0.15 ? 'RAPTOR BURN' : (scrollPct > 0.6 ? 'DEEP TRANSIT' : 'ORBITAL CRUISE');
      }

      renderer.render(scene, camera);
    }

    animate();

    return {
      setPaused: function (paused) {
        motionPaused = paused;
      }
    };
  }

  /* ----------------------------------------------------------
     Interactive Chemical Reaction Chamber (2D Canvas Physics)
  ---------------------------------------------------------- */
  function initReactionLab() {
    var canvas = document.getElementById('reaction-canvas');
    if (!canvas) return null;

    var ctx = canvas.getContext('2d');
    var tempSlider = document.getElementById('temp-slider');
    var tempReadout = document.getElementById('temp-readout');
    var sparkBtn = document.getElementById('spark-btn');
    var resetBtn = document.getElementById('reset-lab-btn');
    var eqBadge = document.getElementById('reaction-equation');
    var statReactants = document.getElementById('stat-reactants');
    var statProducts = document.getElementById('stat-products');
    var statEnergy = document.getElementById('stat-energy');

    var PRESETS = {
      methalox: {
        equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O + 890 kJ/mol',
        activation: 950,
        energyPerReaction: 890,
        a: { label: 'CH₄', color: '#38bdf8', radius: 13 },
        b: { label: 'O₂', color: '#f43f5e', radius: 11 },
        p1: { label: 'CO₂', color: '#a855f7', radius: 14 },
        p2: { label: 'H₂O', color: '#22c55e', radius: 11 }
      },
      hydrolox: {
        equation: '2H₂ + O₂ → 2H₂O + 572 kJ/mol',
        activation: 850,
        energyPerReaction: 572,
        a: { label: 'H₂', color: '#60a5fa', radius: 9 },
        b: { label: 'O₂', color: '#f43f5e', radius: 12 },
        p1: { label: 'H₂O', color: '#34d399', radius: 12 },
        p2: { label: 'H₂O', color: '#34d399', radius: 12 }
      },
      nacl: {
        equation: '2Na + Cl₂ → 2NaCl + 822 kJ/mol',
        activation: 700,
        energyPerReaction: 822,
        a: { label: 'Na', color: '#f59e0b', radius: 12 },
        b: { label: 'Cl₂', color: '#84cc16', radius: 13 },
        p1: { label: 'NaCl', color: '#f8fafc', radius: 14 },
        p2: { label: 'NaCl', color: '#e2e8f0', radius: 14 }
      }
    };

    var currentPresetKey = 'methalox';
    var temperature = tempSlider ? Number(tempSlider.value) : 650;
    var particles = [];
    var shockwaves = [];
    var totalEnergy = 0;

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(360, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnParticles() {
      var preset = PRESETS[currentPresetKey];
      var rect = canvas.parentElement.getBoundingClientRect();
      var w = rect.width || 600;
      var h = rect.height || 400;

      particles = [];
      shockwaves = [];
      totalEnergy = 0;

      for (var i = 0; i < 28; i++) {
        var isA = i % 2 === 0;
        var spec = isA ? preset.a : preset.b;
        var angle = Math.random() * Math.PI * 2;
        var speed = (0.7 + Math.random() * 1.1) * (temperature / 900);
        particles.push({
          kind: isA ? 'A' : 'B',
          isProduct: false,
          label: spec.label,
          color: spec.color,
          r: spec.radius,
          x: spec.radius + Math.random() * (w - spec.radius * 2),
          y: spec.radius + Math.random() * (h - spec.radius * 2),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          excited: 0
        });
      }

      if (eqBadge) eqBadge.textContent = preset.equation;
      updateTelemetry();
    }

    function triggerShockwave(cx, cy) {
      var rect = canvas.parentElement.getBoundingClientRect();
      var x = typeof cx === 'number' ? cx : rect.width * 0.5;
      var y = typeof cy === 'number' ? cy : rect.height * 0.5;

      shockwaves.push({ x: x, y: y, r: 8, maxR: 180, alpha: 1 });

      particles.forEach(function (p) {
        var dx = p.x - x;
        var dy = p.y - y;
        var dist = Math.hypot(dx, dy) || 1;
        if (dist < 180) {
          var boost = (1 - dist / 180) * 3.2;
          p.vx += (dx / dist) * boost;
          p.vy += (dy / dist) * boost;
          p.excited = 1;
        }
      });
    }

    function updateTelemetry() {
      var reactants = 0;
      var products = 0;
      for (var i = 0; i < particles.length; i++) {
        if (particles[i].isProduct) products++;
        else reactants++;
      }
      if (statReactants) statReactants.textContent = String(reactants);
      if (statProducts) statProducts.textContent = String(products);
      if (statEnergy) statEnergy.textContent = totalEnergy.toLocaleString() + ' kJ';
    }

    // Bind Controls
    document.querySelectorAll('[data-reaction]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('[data-reaction]').forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        currentPresetKey = tab.getAttribute('data-reaction') || 'methalox';
        spawnParticles();
      });
    });

    if (tempSlider && tempReadout) {
      tempSlider.addEventListener('input', function () {
        temperature = Number(tempSlider.value);
        tempReadout.textContent = temperature + ' K';
      });
    }

    if (sparkBtn) {
      sparkBtn.addEventListener('click', function () {
        triggerShockwave();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', spawnParticles);
    }

    canvas.addEventListener('click', function (e) {
      var rect = canvas.getBoundingClientRect();
      triggerShockwave(e.clientX - rect.left, e.clientY - rect.top);
    });

    window.addEventListener('resize', resizeCanvas);

    resizeCanvas();
    spawnParticles();

    function step() {
      requestAnimationFrame(step);

      var rect = canvas.parentElement.getBoundingClientRect();
      var w = rect.width || 600;
      var h = rect.height || 400;

      ctx.clearRect(0, 0, w, h);

      var preset = PRESETS[currentPresetKey];
      var speedFactor = temperature / 1000;

      if (!motionPaused) {
        // Move & Wall Bounce
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.x += p.vx * speedFactor;
          p.y += p.vy * speedFactor;

          if (p.excited > 0) p.excited = Math.max(0, p.excited - 0.02);

          if (p.x - p.r < 0) { p.x = p.r; p.vx *= -1; }
          if (p.x + p.r > w) { p.x = w - p.r; p.vx *= -1; }
          if (p.y - p.r < 0) { p.y = p.r; p.vy *= -1; }
          if (p.y + p.r > h) { p.y = h - p.r; p.vy *= -1; }
        }

        // Collisions & Reactions
        for (var a = 0; a < particles.length; a++) {
          for (var b = a + 1; b < particles.length; b++) {
            var p1 = particles[a];
            var p2 = particles[b];
            var dx = p2.x - p1.x;
            var dy = p2.y - p1.y;
            var dist = Math.hypot(dx, dy);
            var minDist = p1.r + p2.r;

            if (dist < minDist && dist > 0) {
              var nx = dx / dist;
              var ny = dy / dist;
              var overlap = (minDist - dist) * 0.5;
              p1.x -= nx * overlap;
              p1.y -= ny * overlap;
              p2.x += nx * overlap;
              p2.y += ny * overlap;

              var dvx = p1.vx - p2.vx;
              var dvy = p1.vy - p2.vy;
              var impact = dvx * nx + dvy * ny;
              if (impact > 0) {
                p1.vx -= impact * nx;
                p1.vy -= impact * ny;
                p2.vx += impact * nx;
                p2.vy += impact * ny;
              }

              // Check Reaction Condition
              var canReact = !p1.isProduct && !p2.isProduct && p1.kind !== p2.kind;
              var effectiveTemp = temperature + (p1.excited + p2.excited) * 900;
              if (canReact && effectiveTemp >= preset.activation) {
                p1.isProduct = true;
                p1.label = preset.p1.label;
                p1.color = preset.p1.color;
                p1.r = preset.p1.radius;

                p2.isProduct = true;
                p2.label = preset.p2.label;
                p2.color = preset.p2.color;
                p2.r = preset.p2.radius;

                totalEnergy += preset.energyPerReaction;
                shockwaves.push({
                  x: (p1.x + p2.x) * 0.5,
                  y: (p1.y + p2.y) * 0.5,
                  r: 6,
                  maxR: 65,
                  alpha: 0.9
                });
                updateTelemetry();
              }
            }
          }
        }
      }

      // Draw Shockwaves
      for (var s = shockwaves.length - 1; s >= 0; s--) {
        var sw = shockwaves[s];
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(245, 158, 11, ' + sw.alpha + ')';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (!motionPaused) {
          sw.r += 3.5;
          sw.alpha -= 0.03;
          if (sw.alpha <= 0 || sw.r >= sw.maxR) {
            shockwaves.splice(s, 1);
          }
        }
      }

      // Draw Molecules
      for (var k = 0; k < particles.length; k++) {
        var mol = particles[k];
        ctx.beginPath();
        ctx.arc(mol.x, mol.y, mol.r, 0, Math.PI * 2);
        ctx.fillStyle = mol.color;
        ctx.globalAlpha = mol.isProduct ? 0.92 : 0.85;
        ctx.fill();

        if (mol.excited > 0.1) {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#05070c';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mol.label, mol.x, mol.y);
      }
    }

    step();

    return {
      setPaused: function (paused) {
        motionPaused = paused;
      }
    };
  }
})();

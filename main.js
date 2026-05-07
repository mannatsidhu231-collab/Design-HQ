/* ========== Designer's HQ — Main Script ========== */
(function () {
  'use strict';

  /* ---------- Reduced Motion Check ---------- */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lenis Smooth Scroll ---------- */
  const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true });
  function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  /* Sync Lenis with GSAP ScrollTrigger */
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ========== CUSTOM CURSOR — Crosshair + Rotating Ring ========== */
  const cursor = document.getElementById('cursor');
  const cursorGlow = document.getElementById('cursorGlow');
  const ring = document.getElementById('cursorRing');
  let mX = -100, mY = -100, rX = -100, rY = -100, gX = -100, gY = -100;

  if (cursor && ring && window.innerWidth > 768) {
    const setCursorX = gsap.quickSetter(cursor, 'left', 'px');
    const setCursorY = gsap.quickSetter(cursor, 'top', 'px');

    document.addEventListener('mousemove', (e) => {
      mX = e.clientX; mY = e.clientY;
      setCursorX(mX); setCursorY(mY);
    }, { passive: true });

    /* Ring + Glow follow with lerp */
    gsap.ticker.add(() => {
      rX += (mX - rX) * 0.18;
      rY += (mY - rY) * 0.18;
      ring.style.left = rX + 'px';
      ring.style.top = rY + 'px';
      gX += (mX - gX) * 0.08;
      gY += (mY - gY) * 0.08;
      cursorGlow.style.left = gX + 'px';
      cursorGlow.style.top = gY + 'px';
    });

    /* Hover state */
    document.querySelectorAll('[data-cursor-hover]').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    /* Click */
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));
  }

  /* ========== THREE.JS PARTICLE PARALLAX ========== */
  if (!prefersReduced) {
    const canvas = document.getElementById('heroCanvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    /* Create 3 depth layers of particles */
    function createParticleLayer(count, zMin, zMax, size, color, opacity) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 100;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 100;
        pos[i * 3 + 2] = zMin + Math.random() * (zMax - zMin);
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ size, color, transparent: true, opacity, sizeAttenuation: true });
      const points = new THREE.Points(geo, mat);
      scene.add(points);
      return points;
    }

    const farLayer = createParticleLayer(80, -50, -20, 0.15, 0x888888, 0.3);
    const midLayer = createParticleLayer(70, -20, 10, 0.25, 0xF0F0F0, 0.5);
    const nearLayer = createParticleLayer(50, 10, 50, 0.4, 0xC8FF00, 0.7);

    let camTargetX = 0, camTargetY = 0;
    window.addEventListener('mousemove', (e) => {
      camTargetX = (e.clientX / window.innerWidth - 0.5) * 4;
      camTargetY = -(e.clientY / window.innerHeight - 0.5) * 4;
    }, { passive: true });

    /* ScrollTrigger camera fly-through */
    ScrollTrigger.create({
      trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (self) => { camera.position.z = 30 - self.progress * 20; }
    });

    /* Drift animation */
    let driftTime = 0;
    function animateThree() {
      requestAnimationFrame(animateThree);
      driftTime += 0.002;
      camera.position.x += (camTargetX - camera.position.x) * 0.05;
      camera.position.y += (camTargetY - camera.position.y) * 0.05;

      farLayer.rotation.y = driftTime * 0.1;
      midLayer.rotation.y = driftTime * 0.15;
      nearLayer.rotation.y = driftTime * 0.2;
      farLayer.rotation.x = Math.sin(driftTime) * 0.05;
      midLayer.rotation.x = Math.sin(driftTime * 0.8) * 0.08;
      nearLayer.rotation.x = Math.sin(driftTime * 0.6) * 0.1;

      renderer.render(scene, camera);
    }
    animateThree();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ========== GSAP LIQUID BLOBS ========== */
  if (!prefersReduced) {
    const blobs = document.querySelectorAll('.blob');
    blobs.forEach((blob, i) => {
      gsap.to(blob, {
        x: gsap.utils.random(-200, 200), y: gsap.utils.random(-150, 150),
        scale: gsap.utils.random(0.8, 1.4), opacity: gsap.utils.random(0.3, 0.7),
        duration: gsap.utils.random(6, 12), repeat: -1, yoyo: true,
        ease: 'sine.inOut', delay: i * 0.8
      });
    });

    /* Mouse follow for nearest blob */
    window.addEventListener('mousemove', (e) => {
      gsap.to(blobs[0], {
        x: (e.clientX - window.innerWidth / 2) * 0.3,
        y: (e.clientY - window.innerHeight / 2) * 0.3,
        duration: 2, ease: 'power2.out'
      });
    }, { passive: true });
  }

  /* ========== HERO TEXT ANIMATION ========== */
  if (!prefersReduced) {
    const titleWords = document.querySelectorAll('.title-word');
    gsap.set(titleWords, { y: 120, opacity: 0 });
    gsap.to(titleWords, {
      y: 0, opacity: 1, duration: 1.2, stagger: 0.15,
      ease: 'power4.out', delay: 0.3
    });

    gsap.from('.hero-tag', { y: 30, opacity: 0, duration: 0.8, delay: 0.1, ease: 'power3.out' });
    gsap.from('.hero-desc', { y: 30, opacity: 0, duration: 0.8, delay: 0.8, ease: 'power3.out' });
    gsap.from('.hero-actions', { y: 30, opacity: 0, duration: 0.8, delay: 1, ease: 'power3.out' });
    gsap.from('.hero-stats', { y: 30, opacity: 0, duration: 0.8, delay: 1.2, ease: 'power3.out' });
  }

  /* ========== SECTION HEADING ANIMATIONS ========== */
  if (!prefersReduced) {
    gsap.utils.toArray('[data-animate="slide-left"]').forEach((el) => {
      gsap.from(el, {
        x: -80, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
      });
    });

    gsap.utils.toArray('.section-desc').forEach((el) => {
      gsap.from(el, {
        y: 20, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.2,
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });
  }

  /* ========== RESOURCE CARDS — Rich Entrance + Magnetic Pull ========== */
  if (!prefersReduced) {
    const cards = gsap.utils.toArray('.resource-card');
    cards.forEach((card, i) => {
      gsap.from(card, {
        y: 80, opacity: 0, rotateX: 8, scale: 0.95,
        duration: 0.9, delay: i * 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 92%' }
      });
      /* Animate icon float */
      const icon = card.querySelector('.card-icon-anim');
      if (icon) {
        gsap.to(icon, {
          y: -4, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.3
        });
      }
    });
  }

  /* ========== MAGNETIC CARD TILT + PULL ========== */
  if (window.innerWidth > 768) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const xRotTo = gsap.quickTo(card, 'rotateY', { duration: 0.3, ease: 'power2.out' });
      const yRotTo = gsap.quickTo(card, 'rotateX', { duration: 0.3, ease: 'power2.out' });
      const xMoveTo = gsap.quickTo(card, 'x', { duration: 0.4, ease: 'power2.out' });
      const yMoveTo = gsap.quickTo(card, 'y', { duration: 0.4, ease: 'power2.out' });

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        xRotTo(x * 12);
        yRotTo(-y * 12);
        xMoveTo(x * 8);
        yMoveTo(y * 8);
      });

      card.addEventListener('mouseleave', () => {
        xRotTo(0); yRotTo(0); xMoveTo(0); yMoveTo(0);
      });
    });
  }

  /* ========== GALLERY FILTER ========== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      galleryItems.forEach((item) => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hidden');
          if (!prefersReduced) {
            gsap.fromTo(item, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'power2.out' });
          }
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  /* Gallery scroll animation */
  if (!prefersReduced) {
    galleryItems.forEach((item) => {
      gsap.from(item, {
        scale: 0.85, opacity: 0, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: item, start: 'top 90%', scrub: false }
      });
    });
  }

  /* ========== TAB SYSTEM ========== */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const tabIndicator = document.getElementById('tabIndicator');

  function updateIndicator(btn) {
    if (!tabIndicator) return;
    tabIndicator.style.width = btn.offsetWidth + 'px';
    tabIndicator.style.left = btn.offsetLeft + 'px';
  }

  if (tabBtns.length) updateIndicator(tabBtns[0]);

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateIndicator(btn);
      const tab = btn.dataset.tab;
      tabPanels.forEach((p) => {
        p.classList.toggle('active', p.dataset.panel === tab);
      });
    });
  });

  /* ========== STATS COUNTER ========== */
  const statNums = document.querySelectorAll('.stat-num');
  if (!prefersReduced) {
    statNums.forEach((num) => {
      const target = parseInt(num.dataset.count);
      ScrollTrigger.create({
        trigger: num, start: 'top 90%',
        onEnter: () => {
          gsap.to(num, {
            innerText: target, duration: 2, ease: 'power2.out', snap: { innerText: 1 },
            onUpdate: function () { num.textContent = Math.round(gsap.getProperty(num, 'innerText')); }
          });
          /* Use a counter object approach */
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target, duration: 2, ease: 'power2.out',
            onUpdate: () => { num.textContent = Math.round(obj.val); }
          });
        },
        once: true
      });
    });
  }

  /* ========== MOTION SHOWCASE SCROLL TRIGGERS ========== */
  if (!prefersReduced) {
    gsap.utils.toArray('.motion-card').forEach((card, i) => {
      gsap.from(card, {
        y: 50, opacity: 0, duration: 0.7, delay: i * 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 90%' }
      });
    });
  }




  /* ========== PARALLAX SCROLL LAYERS ========== */
  if (!prefersReduced) {
    gsap.utils.toArray('.section').forEach((section) => {
      const bg = section.querySelector('.section-tag');
      if (bg) {
        gsap.to(bg, {
          y: -30,
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    });
  }

  /* ========== NAV SCROLL EFFECT ========== */
  const nav = document.getElementById('mainNav');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > 100) {
      nav.style.background = 'rgba(8,8,8,0.85)';
    } else {
      nav.style.background = 'rgba(8,8,8,0.6)';
    }
    lastScroll = current;
  }, { passive: true });

  /* ========== SMOOTH ANCHOR LINKS ========== */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) lenis.scrollTo(target, { offset: -80 });
    });
  });

})();

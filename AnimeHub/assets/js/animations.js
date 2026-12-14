/* ==========================================================================
   AniVerse — motion layer
   GSAP for choreographed entrances, IntersectionObserver for reveals,
   Three.js for the lightweight hero particle field, CSS handles the rest.
   ========================================================================== */

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   Scroll reveals
   -------------------------------------------------------------------------- */

export function initReveals() {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;

  if (prefersReduced() || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
  );

  els.forEach((el, i) => {
    el.style.setProperty("--reveal-delay", `${Math.min(i % 6, 5) * 40}ms`);
    io.observe(el);
  });
}

export function revealNew(node) {
  if (!node) return;
  node.classList.add("reveal");
  requestAnimationFrame(() => node.classList.add("is-visible"));
}

/* --------------------------------------------------------------------------
   Hero entrance + pointer parallax
   -------------------------------------------------------------------------- */

export function initHero({ onSlideChange } = {}) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  if (window.gsap && !prefersReduced()) {
    const content = hero.querySelector(".hero__content");
    const aside = hero.querySelector(".hero__aside");
    const tl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    if (content) {
      tl.fromTo(
        content.children,
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.07, delay: 0.15 }
      );
    }
    if (aside) tl.fromTo(aside, { y: 30, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 1.1 }, "-=0.7");
  }

  /* Slide change choreography */
  hero.addEventListener("aniverse:slide", (e) => {
    const { content, aside } = e.detail || {};
    if (window.gsap && !prefersReduced()) {
      if (content) {
        window.gsap.fromTo(
          content.children,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.05, ease: "power3.out", overwrite: "auto" }
        );
      }
      if (aside) {
        window.gsap.fromTo(
          aside,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", overwrite: "auto" }
        );
      }
    }
  });

  /* Pointer parallax */
  if (prefersReduced() || window.matchMedia("(pointer: coarse)").matches) return;

  const layers = [...hero.querySelectorAll("[data-parallax]")];
  let raf = null;
  let targetX = 0;
  let targetY = 0;

  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    targetX = (e.clientX - rect.left) / rect.width - 0.5;
    targetY = (e.clientY - rect.top) / rect.height - 0.5;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const depth = (el) => Number(el.dataset.parallax) || 1;
      layers.forEach((el) => {
        const d = depth(el);
        el.style.transform = `translate3d(${(-targetX * 14 * d).toFixed(2)}px, ${(-targetY * 10 * d).toFixed(2)}px, 0)`;
      });
    });
  });

  hero.addEventListener("pointerleave", () => {
    layers.forEach((el) => {
      el.style.transform = "";
    });
  });

  if (onSlideChange) onSlideChange();
}

/* --------------------------------------------------------------------------
   Poster tilt
   -------------------------------------------------------------------------- */

export function initTilt(selector = "[data-tilt]") {
  if (prefersReduced() || window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(selector).forEach((el) => {
    const strength = Number(el.dataset.tiltStrength) || 7;
    let raf = null;
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        el.style.transform = `perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg)`;
      });
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

/* --------------------------------------------------------------------------
   Three.js particle field (no textures, desktop only, ~300 points)
   -------------------------------------------------------------------------- */

export function initHeroParticles() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || !window.THREE || prefersReduced()) return;
  if (window.matchMedia("(max-width: 900px)").matches) return;

  const THREE = window.THREE;
  let width = canvas.clientWidth;
  let height = canvas.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
  camera.position.z = 14;

  const count = Math.min(340, Math.floor(width / 4.2));
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    seeds[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const color = getComputedStyle(document.documentElement).getPropertyValue("--particle").trim() || "#a78bfa";
  const material = new THREE.PointsMaterial({
    color: new THREE.Color(color),
    size: 0.075,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let mouseX = 0;
  let mouseY = 0;
  const hero = document.querySelector(".hero");
  hero?.addEventListener("pointermove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.9;
  });

  const onTheme = (e) => {
    material.color.set(e.detail?.particle || "#a78bfa");
  };
  window.addEventListener("aniverse:theme", onTheme);

  let raf = 0;
  let running = true;
  const basePositions = positions.slice(0);

  const animate = () => {
    if (!running) return;
    const t = performance.now() * 0.00018;
    camera.position.x += (mouseX - camera.position.x) * 0.03;
    camera.position.y += (-mouseY - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    const arr = geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = basePositions[i * 3 + 1] + Math.sin(t * 8 + seeds[i]) * 0.35;
      arr[i * 3] = basePositions[i * 3] + Math.cos(t * 5 + seeds[i]) * 0.18;
    }
    geometry.attributes.position.needsUpdate = true;
    points.rotation.y = Math.sin(t * 0.7) * 0.08;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(animate);
  };

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
      renderer.setAnimationLoop(null);
    } else if (!running) {
      running = true;
      animate();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  const cleanup = () => {
    running = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("aniverse:theme", onTheme);
  };
  window.addEventListener("pagehide", cleanup, { once: true });

  animate();
}

/* --------------------------------------------------------------------------
   Sticky sub-nav highlight (detail page)
   -------------------------------------------------------------------------- */

export function initSectionSpy() {
  const nav = document.querySelector(".detail-nav");
  if (!nav || !("IntersectionObserver" in window)) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);
  if (!sections.length) return;

  const setActive = (id) => {
    links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.2, 0.5] }
  );
  sections.forEach((s) => io.observe(s));
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

export function initMotion() {
  initReveals();
  initTilt();
  initHeroParticles();
}

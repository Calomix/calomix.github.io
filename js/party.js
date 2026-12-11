// Inicializar el carrusel antes de traducir las diapositivas.
(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const frameInterval = 3000;
  const projectInterval = 10000;

  document.querySelectorAll("[data-carousel]").forEach(section => {
    const rail = section.querySelector(".carousel-rail");
    const controls = section.querySelector(".rail-controls");
    const rotation = controls.querySelector("[data-rail-rotation]");
    const originals = Array.from(rail.children);
    const projects = originals.map((slide, index) => ({
      slide,
      index,
      frame: 0,
      timer: 0,
      views: []
    }));
    const loop = projects.length > 1;

    function register(slide, project) {
      slide.dataset.projectIndex = project.index;
      const frames = Array.from(slide.querySelectorAll(".project-frame"));
      const count = slide.querySelector("[data-frame-count]");
      const button = slide.querySelector(".project-image-next");
      if (button) button.hidden = frames.length < 2;
      const view = { frames, count };
      project.views.push(view);
      showFrame(view, project.frame);
    }

    function copySlide(project) {
      const copy = project.slide.cloneNode(true);
      copy.dataset.carouselCopy = "";
      copy.setAttribute("aria-hidden", "true");
      copy.removeAttribute("aria-labelledby");
      copy.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
      copy.querySelectorAll("a, button").forEach(element => {
        element.removeAttribute("aria-labelledby");
        element.tabIndex = -1;
      });
      register(copy, project);
      return copy;
    }

    projects.forEach(project => register(project.slide, project));
    // Two copies at each seam keep a neighboring card visible during the wrap.
    if (loop) {
      rail.prepend(...projects.slice(-2).map(copySlide));
      rail.append(...projects.slice(0, 2).map(copySlide));
    }

    const slides = Array.from(rail.children);
    let current = 0;
    let width = 0;
    let settleTimer = 0;
    let projectTimer = 0;
    let inView = false;
    let pointerOver = false;
    let paused = false;

    function markCurrent(index) {
      current = index;
      projects.forEach(({ slide, index: position }) => {
        const centered = position === current;
        slide.toggleAttribute("data-current", centered);
        slide.querySelectorAll("a, button").forEach(control => {
          control.tabIndex = centered ? 0 : -1;
        });
      });
    }

    function closestSlide() {
      const bounds = rail.getBoundingClientRect();
      const midpoint = bounds.left + bounds.width / 2;
      let closest = slides[0];
      let distance = Infinity;

      for (const slide of slides) {
        const rect = slide.getBoundingClientRect();
        const delta = Math.abs(rect.left + rect.width / 2 - midpoint);
        if (delta < distance) {
          closest = slide;
          distance = delta;
        }
      }
      return closest;
    }

    function center(slide, immediate = false) {
      const viewport = rail.getBoundingClientRect();
      const card = slide.getBoundingClientRect();
      const left = rail.scrollLeft + card.left + card.width / 2 - viewport.left - viewport.width / 2;
      rail.scrollTo({ left, behavior: immediate || reducedMotion.matches ? "auto" : "smooth" });
    }

    function settle() {
      clearTimeout(settleTimer);
      if (!width) return;
      const slide = closestSlide();
      const index = Number(slide.dataset.projectIndex);
      if (slide.hasAttribute("data-carousel-copy")) center(projects[index].slide, true);
      if (index !== current) markCurrent(index);
      scheduleProject();
    }

    function moveProject(step) {
      if (!loop) return;
      const slot = slides.indexOf(closestSlide());
      const nextSlide = slides[slot + step];
      if (nextSlide) center(nextSlide);
    }

    function showFrame({ frames, count }, activeIndex) {
      frames.forEach((frame, index) => {
        const active = index === activeIndex;
        frame.toggleAttribute("data-active-frame", active);
        if (active) frame.removeAttribute("aria-hidden");
        else frame.setAttribute("aria-hidden", "true");
      });
      if (count) count.textContent = `${activeIndex + 1} / ${frames.length}`;
    }

    function advanceFrame(project) {
      const total = project.views[0].frames.length;
      if (total < 2) return;
      project.frame = (project.frame + 1) % total;
      project.views.forEach(view => showFrame(view, project.frame));
    }

    function autoplayEnabled() {
      return inView && !document.hidden && !paused && !reducedMotion.matches;
    }

    function scheduleFrame(project, delay = frameInterval) {
      clearTimeout(project.timer);
      if (!autoplayEnabled() || project.views[0].frames.length < 2) return;
      project.timer = window.setTimeout(() => {
        advanceFrame(project);
        scheduleFrame(project);
      }, delay);
    }

    function scheduleProject() {
      clearTimeout(projectTimer);
      if (!loop || !autoplayEnabled() || pointerOver || rail.contains(document.activeElement)) return;
      projectTimer = window.setTimeout(() => moveProject(1), projectInterval);
    }

    function syncPlayback() {
      projects.forEach(project => scheduleFrame(project, frameInterval + project.index * 850));
      scheduleProject();
    }

    controls.querySelectorAll("[data-rail-step]").forEach(button => {
      button.hidden = !loop;
      button.addEventListener("click", () => moveProject(Number(button.dataset.railStep)));
    });

    rotation.addEventListener("click", () => {
      paused = !paused;
      rotation.querySelector('[data-rotation-state="running"]').hidden = paused;
      rotation.querySelector('[data-rotation-state="paused"]').hidden = !paused;
      syncPlayback();
    });

    rail.addEventListener("click", event => {
      const slide = event.target.closest(".project-slide");
      if (!slide) return;
      if (slide !== projects[current].slide) {
        event.preventDefault();
        center(slide);
        return;
      }
      if (event.target.closest(".project-image-next")) {
        const project = projects[current];
        advanceFrame(project);
        scheduleFrame(project);
      }
    });

    rail.addEventListener("keydown", event => {
      if (!loop || event.target !== rail || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      moveProject(event.key === "ArrowLeft" ? -1 : 1);
    });

    rail.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      pointerOver = true;
      scheduleProject();
    });
    rail.addEventListener("pointerleave", () => {
      pointerOver = false;
      scheduleProject();
    });
    rail.addEventListener("focusin", scheduleProject);
    rail.addEventListener("focusout", () => queueMicrotask(scheduleProject));

    rail.addEventListener("scroll", () => {
      clearTimeout(projectTimer);
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    }, { passive: true });
    rail.addEventListener("scrollend", settle);

    new ResizeObserver(() => {
      if (width === rail.clientWidth) return;
      width = rail.clientWidth;
      if (!width) return;
      center(projects[current].slide, true);
      rail.dataset.ready = "";
    }).observe(rail);

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .2;
      syncPlayback();
    }, { threshold: .2 }).observe(rail);

    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", () => {
      rotation.hidden = reducedMotion.matches;
      syncPlayback();
    });

    markCurrent(0);
    rotation.hidden = reducedMotion.matches;
    controls.hidden = false;
  });
})();

const scene = document.querySelector(".scene");
const hero = document.querySelector(".eclipse-hero");
const starfield = document.querySelector(".starfield");
const starLayers = starfield.querySelectorAll(".stars");
const dust = document.querySelector(".dust");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const welcome = document.querySelector("#welcome");
const heroContent = document.querySelector("#hero-content");
const heroLogo = heroContent.querySelector(".logo");
const halo = scene.querySelector(".effect");
const heroHome = document.querySelector("#hero-home");
const greeting = document.querySelector("#greeting");
const portal = document.querySelector("#portal");
const siteHeader = document.querySelector("#site-header");
const siteNav = document.querySelector("#site-nav");
const menuSections = Array.from(siteNav.querySelectorAll("a"), link => ({
  link,
  section: document.querySelector(link.hash)
}));
const padding = 40;
const starDensity = [.0036, .00128, .00028];
const starLimits = [8500, 3200, 850];

history.scrollRestoration = "manual";
const startUrl = new URL(window.location.href);
if (startUrl.searchParams.has("view") || startUrl.hash) {
  startUrl.searchParams.delete("view");
  startUrl.hash = "";
  try {
    history.replaceState(history.state, "", startUrl);
  } catch {
    // A local file can restrict history changes. The welcome screen still opens at the top.
  }
}
window.scrollTo(0, 0);
window.addEventListener("pageshow", () => {
  if (document.body.dataset.stage === "welcome") window.scrollTo(0, 0);
});

function positionHalo() {
  const logo = heroLogo.getBoundingClientRect();
  if (!logo.width) return;
  const logoTop = logo.top - hero.getBoundingClientRect().top;
  hero.style.setProperty("--logo-center", `${logoTop + logo.height / 2}px`);

  // Leave room for the curve at the logo's shoulders, including parallax.
  const radius = halo.offsetWidth / 2;
  const shoulder = Math.min(radius, logo.width / 2 + 12);
  const drop = radius - Math.sqrt(radius ** 2 - shoulder ** 2);
  const clearance = Math.max(26, Math.min(46, logo.width * .115));
  const top = Math.max(8, logoTop - drop - clearance);
  scene.style.setProperty("--halo-top", `${Math.round(top)}px`);
}

const haloResize = new ResizeObserver(positionHalo);
[hero, heroLogo, welcome].forEach(element => haloResize.observe(element));
positionHalo();

function drawSky() {
  const width = starfield.clientWidth + padding * 2;
  const height = starfield.clientHeight + padding * 2;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  starLayers.forEach((layer, depth) => {
    layer.width = Math.round(width * pixelRatio);
    layer.height = Math.round(height * pixelRatio);
    const context = layer.getContext("2d");
    if (!context) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Keep the same star pattern when the window is resized.
    let seed = 21 + depth * 101;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const count = Math.min(starLimits[depth], Math.ceil(width * height * starDensity[depth]));
    for (let i = 0; i < count; i++) {
      const x = random() * width;
      const y = random() * height;
      const radius = .35 + random() ** 1.6 * (.58 + depth * .36);
      const brightness = .19 + random() ** 1.5 * (.32 + depth * .17);
      const color = random();
      const tint = color < .10 ? "244, 150, 131" : color < .52 ? "225, 237, 255" : "146, 193, 255";

      if (depth === 2 && radius > 1.35 && brightness > .62) {
        const glowRadius = radius * 5;
        const glow = context.createRadialGradient(x, y, 0, x, y, glowRadius);
        glow.addColorStop(0, `rgba(${tint}, ${brightness * .55})`);
        glow.addColorStop(1, `rgba(${tint}, 0)`);
        context.fillStyle = glow;
        context.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);
      }

      context.fillStyle = `rgba(${tint}, ${brightness})`;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  });
}

function noiseAt(x, y) {
  const hash = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  return (Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0) / 4294967296;
}

function smoothNoise(x, y) {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const dx = x - left;
  const dy = y - top;
  const u = dx * dx * (3 - 2 * dx);
  const v = dy * dy * (3 - 2 * dy);
  const a = noiseAt(left, top) * (1 - u) + noiseAt(left + 1, top) * u;
  const b = noiseAt(left, top + 1) * (1 - u) + noiseAt(left + 1, top + 1) * u;
  return a * (1 - v) + b * v;
}

function drawDust(width, height) {
  // Paint at a lower resolution and let CSS soften the texture as it scales.
  const scale = Math.min(.35, 620 / width, 440 / height);
  dust.width = Math.ceil(width * scale);
  dust.height = Math.ceil(height * scale);
  const context = dust.getContext("2d");
  if (!context) return;

  const pixels = context.createImageData(dust.width, dust.height);
  const aspect = width / height;
  for (let row = 0; row < dust.height; row++) {
    const y = row / dust.height;
    for (let column = 0; column < dust.width; column++) {
      const x = column / dust.width;
      const grain = noiseAt(column, row);
      const flow = smoothNoise(x * 7 * aspect + 11, y * 7 + 21);
      const texture = flow * .45
        + smoothNoise(x * 19 * aspect + 9, y * 19) * .3
        + smoothNoise(x * 57 * aspect, y * 57 + 17) * .18
        + grain * .07;

      // Two irregular dust lanes with different colors and soft, broken edges.
      const coolTrace = .97 - x * .66 + Math.sin(x * 7) * .09;
      const warmTrace = .15 + Math.sin(x * 6 + .4) * .12;
      const drift = (flow - .5) * .22;
      const cool = Math.max(0, 1 - Math.abs(y - coolTrace + drift) / .21) ** 2;
      const warm = Math.max(0, 1 - Math.abs(y - warmTrace - drift) / .14) ** 2;
      const tint = warm / Math.max(warm + cool, .01);
      const wisps = Math.max(0, texture - .23) ** 1.45;
      const offset = (row * dust.width + column) * 4;

      pixels.data[offset] = 74 + 96 * tint;
      pixels.data[offset + 1] = 125 - 59 * tint;
      pixels.data[offset + 2] = 207 - 94 * tint;
      pixels.data[offset + 3] = wisps * (cool * 205 + warm * 158);
    }
  }
  context.putImageData(pixels, 0, 0);
}

const sectionPalettes = {
  profile: { color: [79, 203, 187], seed: 29, stars: .00075 },
  projects: { color: [115, 152, 247], seed: 47, stars: .00045 },
  socials: { color: [210, 124, 209], seed: 73, stars: .00037 },
  footer: { color: [228, 129, 119], seed: 91, stars: .00025 }
};

function nebulaDistance(section, x, y) {
  if (section === "profile") {
    // Follow the same ellipse as the offset teal halo in the stylesheet.
    return Math.hypot((x - .83) / .94, (y - 1.2) / 1.12) - .715;
  }
  if (section === "projects") return y - (.74 - x * .54 + Math.sin(x * 8) * .12);
  if (section === "socials") return y - (.34 + Math.sin(x * 5 - .6) * .29);
  return y - (.3 + Math.cos(x * 6) * .22);
}

const lastSkySize = new WeakMap();

function drawSectionSky(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const last = lastSkySize.get(canvas);
  if (last?.width === width && last.height === height) return;
  lastSkySize.set(canvas, { width, height });

  const section = canvas.dataset.sky;
  const { color, seed, stars } = sectionPalettes[section];
  const scale = Math.min(.5, 640 / width, 420 / height);
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const context = canvas.getContext("2d");
  if (!context) return;
  const pixels = context.createImageData(canvas.width, canvas.height);
  const noiseAspect = width / height;

  for (let row = 0; row < canvas.height; row++) {
    const y = row / canvas.height;
    const edge = Math.min(1, y * 7, (1 - y) * 7);
    for (let column = 0; column < canvas.width; column++) {
      const x = column / canvas.width;
      const u = x * noiseAspect;
      const flow = smoothNoise(u * 5 + seed, y * 6 + seed);
      const texture = flow * .45
        + smoothNoise(u * 13 + seed, y * 16) * .34
        + smoothNoise(u * 36, y * 41 + seed) * .21;
      const distance = nebulaDistance(section, x, y) + (flow - .5) * .13;
      const coreWidth = section === "profile" ? .067 : .12;
      const plume = Math.max(0, 1 - Math.abs(distance) / coreWidth) ** 1.8;
      const wisps = Math.max(0, 1 - Math.abs(distance + .04) / (coreWidth * 2.2)) ** 2;
      const light = Math.max(0, texture - .21) ** 1.35;
      const offset = (row * canvas.width + column) * 4;
      pixels.data[offset] = color[0] + texture * 27;
      pixels.data[offset + 1] = color[1] + texture * 25;
      pixels.data[offset + 2] = color[2] + texture * 26;
      pixels.data[offset + 3] = edge * light * (plume * 193 + wisps * 83);
    }
  }
  context.putImageData(pixels, 0, 0);

  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  const count = Math.min(690, Math.ceil(width * height * stars));
  for (let i = 0; i < count; i++) {
    const x = noiseAt(i + seed, 104) * width;
    const y = noiseAt(i + seed, 207) * height;
    const size = noiseAt(i + seed, 309);
    const opacity = (.19 + size ** 3 * .7) * Math.min(1, y / 40, (height - y) / 40);
    context.fillStyle = `rgba(221, 240, 255, ${opacity})`;
    context.beginPath();
    context.arc(x, y, .5 + size ** 3 * 1.2, 0, Math.PI * 2);
    context.fill();
  }
}

const nearbySkies = new Set();
const skyResize = new ResizeObserver(entries => {
  entries.forEach(({ target }) => {
    if (nearbySkies.has(target)) drawSectionSky(target);
  });
});
const skyVisibility = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) {
      nearbySkies.add(target);
      drawSectionSky(target);
    } else {
      nearbySkies.delete(target);
    }
  });
}, { rootMargin: "240px 0px" });
document.querySelectorAll(".section-sky canvas").forEach(canvas => {
  skyResize.observe(canvas);
  skyVisibility.observe(canvas);
});

let lookX = 0;
let lookY = 0;
let viewFrame = 0;
let pointerActive = false;
const clamp = value => Math.min(1, Math.max(-1, value));

function setView(x, y) {
  lookX = clamp(x);
  lookY = clamp(y);
  if (viewFrame) return;
  viewFrame = requestAnimationFrame(() => {
    viewFrame = 0;
    document.body.style.setProperty("--look-x", lookX);
    document.body.style.setProperty("--look-y", lookY);
  });
}

function setupTilt() {
  const orientation = window.DeviceOrientationEvent;
  if (!window.isSecureContext || !orientation) return null;

  const touchScreen = matchMedia("(pointer: coarse)");
  const tools = document.querySelector("#motion-tools");
  const button = document.querySelector("#motion-button");
  const status = document.querySelector("#motion-status");
  const needsPermission = typeof orientation.requestPermission === "function";
  let requestedPermission = false;
  let permitted = !needsPermission;
  let enabled = !needsPermission;
  let listening = false;
  let neutral;
  let lastUpdate = -Infinity;

  function recenter() {
    neutral = undefined;
    lastUpdate = -Infinity;
  }

  function followTilt({ beta, gamma, timeStamp }) {
    if (reducedMotion.matches) {
      updateListener();
      return;
    }
    if (pointerActive || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;

    const angle = window.screen.orientation?.angle ?? window.orientation ?? 0;
    if (!neutral || neutral.angle !== angle) {
      neutral = { beta, gamma, angle };
      setView(0, 0);
      return;
    }

    if (timeStamp - lastUpdate < 45) return;
    lastUpdate = timeStamp;
    const radians = angle * Math.PI / 180;
    const side = gamma - neutral.gamma;
    const forward = ((beta - neutral.beta + 540) % 360) - 180;
    const x = .75 * clamp((side * Math.cos(radians) + forward * Math.sin(radians)) / 22);
    const y = .75 * clamp((forward * Math.cos(radians) - side * Math.sin(radians)) / 22);

    if (Math.abs(x - lookX) >= .02 || Math.abs(y - lookY) >= .02) setView(x, y);
  }

  function updateListener() {
    const available = touchScreen.matches && !reducedMotion.matches;
    tools.hidden = !available || !needsPermission;
    const shouldListen = available && enabled && !document.hidden;
    if (shouldListen === listening) return;

    listening = shouldListen;
    recenter();
    if (listening) {
      window.addEventListener("deviceorientation", followTilt, { passive: true });
    } else {
      window.removeEventListener("deviceorientation", followTilt);
      if (!pointerActive) setView(0, 0);
    }
  }

  async function requestTiltPermission() {
    requestedPermission = true;
    button.disabled = true;
    try {
      permitted = await orientation.requestPermission() === "granted";
    } catch {
      permitted = false;
    } finally {
      button.disabled = false;
    }
    status.hidden = permitted;
    return permitted;
  }

  function setEnabled(next) {
    enabled = next;
    button.setAttribute("aria-pressed", String(enabled));
    updateListener();
  }

  async function enableOnStart() {
    if (!needsPermission || requestedPermission || !touchScreen.matches || reducedMotion.matches) return;
    if (await requestTiltPermission()) setEnabled(true);
  }

  button.addEventListener("click", async () => {
    if (!permitted && !(await requestTiltPermission())) return;
    setEnabled(!enabled);
  });

  document.addEventListener("visibilitychange", updateListener);
  touchScreen.addEventListener("change", updateListener);
  reducedMotion.addEventListener("change", updateListener);
  updateListener();
  return { recenter, enableOnStart };
}

const tilt = setupTilt();

window.addEventListener("pointermove", event => {
  if (reducedMotion.matches || event.pointerType === "touch") return;
  pointerActive = true;
  setView(
    event.clientX / window.innerWidth * 2 - 1,
    event.clientY / window.innerHeight * 2 - 1
  );
}, { passive: true });

function resetPointer() {
  if (!pointerActive) return;
  pointerActive = false;
  tilt?.recenter();
  setView(0, 0);
}

document.documentElement.addEventListener("pointerleave", resetPointer);
window.addEventListener("blur", resetPointer);
reducedMotion.addEventListener("change", () => {
  pointerActive = false;
  setView(0, 0);
});

const arrowDirections = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};

window.addEventListener("keydown", event => {
  if (reducedMotion.matches || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target instanceof Element && event.target.closest("[data-language-picker]")) return;
  switch (event.key) {
    case "Escape":
      pointerActive = false;
      tilt?.recenter();
      setView(0, 0);
      return;
    case "ArrowLeft":
    case "ArrowRight":
    case "ArrowUp":
    case "ArrowDown": {
      if (portal.hidden) event.preventDefault();
      pointerActive = false;
      const [x, y] = arrowDirections[event.key];
      setView(lookX + x * .22, lookY + y * .22);
    }
  }
});

new ResizeObserver(drawSky).observe(starfield);
new ResizeObserver(() => {
  drawDust(scene.clientWidth + padding * 2, scene.clientHeight + padding * 2);
}).observe(scene);

let activeMenuLink;
let menuFrame = 0;
let requestedSection;

function updateActiveSection() {
  menuFrame = 0;
  const readingLine = Math.min(150, window.innerHeight * .24);
  let nextLink = menuSections[0].link;

  for (const { link, section } of menuSections) {
    if (section.getBoundingClientRect().top <= readingLine) nextLink = link;
  }
  const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (atBottom && requestedSection !== nextLink.hash) {
    nextLink = menuSections.at(-1).link;
  }

  if (nextLink === activeMenuLink) return;
  activeMenuLink?.removeAttribute("aria-current");
  nextLink.setAttribute("aria-current", "location");
  activeMenuLink = nextLink;
}

function scheduleMenuUpdate() {
  if (!portal.hidden && !menuFrame) menuFrame = requestAnimationFrame(updateActiveSection);
}

window.addEventListener("scroll", scheduleMenuUpdate, { passive: true });
window.addEventListener("resize", scheduleMenuUpdate);

document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const link = event.target instanceof Element && event.target.closest('a[href^="#"]');
  const destination = menuSections.find(item => item.link.hash === link?.hash)?.section;
  if (!destination || portal.hidden) return;

  event.preventDefault();
  requestedSection = link.hash;
  const heading = destination.querySelector(destination === hero ? "#home-title" : "h2");
  heading?.focus({ preventScroll: true });
  destination.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
  scheduleMenuUpdate();
});

function fadeOpacity(element, from, to, duration) {
  if (reducedMotion.matches) return Promise.resolve();
  return element.animate([{ opacity: from }, { opacity: to }], {
    duration,
    easing: "ease-in-out"
  }).finished;
}

document.querySelector("#start").addEventListener("click", async () => {
  await tilt?.enableOnStart();
  document.body.dataset.stage = "greeting";
  heroContent.inert = true;
  siteHeader.inert = true;
  greeting.hidden = false;
  document.querySelector("#greeting-title").focus({ preventScroll: true });
  await Promise.all([
    fadeOpacity(heroContent, 1, 0, 380),
    fadeOpacity(siteHeader, 1, 0, 380),
    fadeOpacity(greeting, 0, 1, 380)
  ]);
  heroContent.style.visibility = "hidden";
  siteHeader.hidden = true;

  window.setTimeout(async () => {
    welcome.inert = true;
    heroHome.hidden = false;
    heroContent.style.visibility = "";
    document.body.dataset.stage = "home";
    portal.inert = true;
    portal.hidden = false;
    positionHalo();
    await Promise.all([
      fadeOpacity(greeting, 1, 0, 420),
      fadeOpacity(heroContent, 0, 1, 420),
      fadeOpacity(portal, 0, 1, 420)
    ]);
    greeting.hidden = true;
    heroContent.inert = false;
    siteHeader.hidden = false;
    siteHeader.inert = false;
    siteNav.hidden = false;
    portal.inert = false;
    document.querySelector("#home-title").focus({ preventScroll: true });
    fadeOpacity(siteHeader, 0, 1, 240);
    scheduleMenuUpdate();
  }, reducedMotion.matches ? 1500 : 1850);
}, { once: true });

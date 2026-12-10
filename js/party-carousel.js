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
      const button = slide.querySelector(".project-image-next");
      if (button && frames.length > 1) button.hidden = false;
      project.views.push({ frames, count: slide.querySelector("[data-frame-count]") });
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

    function advanceFrame(project) {
      const total = project.views[0].frames.length;
      if (total < 2) return;
      project.frame = (project.frame + 1) % total;
      project.views.forEach(({ frames, count }) => {
        frames.forEach((frame, index) => {
          const active = index === project.frame;
          frame.toggleAttribute("data-active-frame", active);
          if (active) frame.removeAttribute("aria-hidden");
          else frame.setAttribute("aria-hidden", "true");
        });
        if (count) count.textContent = `${project.frame + 1} / ${total}`;
      });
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

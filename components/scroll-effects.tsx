"use client";

import { useEffect } from "react";

export function ScrollEffects() {
  useEffect(() => {
    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        observer.unobserve(element);
        if (element.classList.contains("count")) {
          const target = Number(element.getAttribute("data-to"));
          const suffix = element.getAttribute("data-suffix") ?? "";
          const start = performance.now();
          const animate = (now: number) => {
            const progress = Math.min(1, (now - start) / 1800);
            const eased = 1 - Math.pow(1 - progress, 4);
            element.textContent = `${Math.round(target * eased).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")}${progress === 1 ? suffix : ""}`;
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        } else {
          element.classList.add("in");
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    const observe = (root: ParentNode) => {
      root.querySelectorAll(".reveal:not(.in), .img-reveal:not(.in), .count:not(.done)").forEach((element) => {
        if (observed.has(element)) return;
        observed.add(element);
        if (element.classList.contains("count")) element.classList.add("done");
        observer.observe(element);
      });
    };

    observe(document);
    const mutations = new MutationObserver((records) => records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          observe(node);
          if (node.matches(".reveal:not(.in), .img-reveal:not(.in), .count:not(.done)")) observe(node.parentElement ?? node);
        }
      });
    }));
    mutations.observe(document.body, { childList: true, subtree: true });

    let ticking = false;
    const updateScroll = () => {
      const progress = document.documentElement.scrollHeight - window.innerHeight;
      const bar = document.querySelector<HTMLElement>(".scroll-progress");
      if (bar) bar.style.transform = `scaleX(${progress > 0 ? window.scrollY / progress : 0})`;
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((image) => {
        const bounds = image.parentElement?.getBoundingClientRect();
        if (!bounds || bounds.bottom < 0 || bounds.top > window.innerHeight) return;
        const offset = (bounds.top + bounds.height / 2 - window.innerHeight / 2) * Number(image.dataset.parallax);
        image.style.transform = `translateY(${-offset - 20}px)`;
      });
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}

'use client';

import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * All landing-page motion, in one place.
 *
 * Renders nothing. It reads the data-lp-* attributes on the server-rendered
 * markup and animates them, which keeps the sections themselves plain server
 * components with no motion logic threaded through the JSX.
 *
 * The contract with the page: the inline boot script sets
 * html[data-motion="ready"] only when JavaScript is on AND the visitor has
 * not asked for reduced motion. That flag is what applies the hidden start
 * states in globals.css. If it is absent the page is already in its final
 * state, so this component does nothing at all rather than animating from a
 * position CSS never set.
 */

/** 184500 → "184 500", matching the spacing used across the page. */
function formatCount(value) {
  const sign = value < 0 ? '−' : '';
  return sign + String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function countUp(element, timeline, position) {
  const target = Number(element.dataset.lpCount);
  if (!Number.isFinite(target)) return;
  const suffix = element.dataset.lpCountSuffix ?? '';
  const counter = { value: 0 };

  timeline.to(
    counter,
    {
      value: target,
      duration: 1.5,
      ease: 'power2.out',
      onUpdate: () => {
        element.textContent = formatCount(Math.round(counter.value)) + suffix;
      },
      // Pin the exact figure at the end. Easing that is interrupted — a
      // scroll away mid-count, a backgrounded tab — must not leave a price
      // reading 125 999 instead of 126 000.
      onComplete: () => {
        element.textContent = formatCount(target) + suffix;
      },
    },
    position
  );
}

export default function LandingMotion() {
  useLayoutEffect(() => {
    if (document.documentElement.dataset.motion !== 'ready') return;

    const ctx = gsap.context(() => {
      const ease = 'expo.out';

      // ── Entrance ────────────────────────────────────────────────────────
      // One orchestrated load rather than the same fade on six elements: the
      // headline wipes up from a clipped line, the shell settles underneath
      // it, and the two overlap so the fold resolves as a single movement.
      gsap.set('[data-lp-rise]', { y: 18 });
      gsap.set('[data-lp-shell]', { y: 44, scale: 0.985 });
      gsap.set('[data-lp-nav]', { y: -10 });
      gsap.set('[data-lp-badge]', { y: 8, scale: 0.96 });
      // Restate the headline offset as a GSAP-owned yPercent. The CSS start
      // state uses translateY(110%), which GSAP would otherwise read back as
      // a pixel value and leave in place while animating yPercent to 0 —
      // the line would never arrive.
      gsap.set('[data-lp-line] > span', { yPercent: 110, y: 0 });

      const hero = gsap.timeline({ defaults: { ease, duration: 0.8 } });
      hero
        .to('[data-lp-nav]', { opacity: 1, y: 0, duration: 0.6 }, 0)
        .to('[data-lp-badge]', { opacity: 1, y: 0, scale: 1, duration: 0.7 }, 0.06)
        .to(
          '[data-lp-line] > span',
          { yPercent: 0, duration: 1.15, stagger: 0.075 },
          0.12
        )
        .to('[data-lp-hero-deck]', { opacity: 1, y: 0 }, 0.46)
        .to(
          '[data-lp-hero-cta] > *',
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.07 },
          0.56
        )
        .to('[data-lp-hero-note]', { opacity: 1, duration: 0.7 }, 0.72)
        .to(
          '[data-lp-shell]',
          { opacity: 1, y: 0, scale: 1, duration: 1.25 },
          0.34
        );

      // ── Generic scroll reveals ──────────────────────────────────────────
      // Batched so a hundred elements share a handful of triggers.
      ScrollTrigger.batch('[data-lp-rise]', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.065,
            ease,
          }),
      });

      ScrollTrigger.batch('[data-lp-fade]', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, duration: 0.7, stagger: 0.05 }),
      });

      // ── Inside the dashboard illustration ───────────────────────────────
      // Held until the shell is actually on screen, so the chart draws while
      // someone is looking at it rather than during the page load.
      const shell = document.querySelector('[data-lp-shell]');
      if (shell) {
        const inner = gsap.timeline({
          scrollTrigger: { trigger: shell, start: 'top 78%', once: true },
        });

        const line = shell.querySelector('[data-lp-spark-line]');
        if (line) {
          const length = line.getTotalLength();
          inner.fromTo(
            line,
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' },
            0
          );
          inner.from(
            shell.querySelector('[data-lp-spark-area]'),
            { opacity: 0, duration: 0.9 },
            0.5
          );
        }

        inner.from(
          shell.querySelectorAll('[data-lp-bar]'),
          { scaleX: 0, duration: 1, stagger: 0.07, ease },
          0.15
        );

        shell
          .querySelectorAll('[data-lp-count]')
          .forEach((element) => countUp(element, inner, 0.1));
      }

      // ── Counters outside the shell ──────────────────────────────────────
      gsap.utils.toArray('[data-lp-count-group]').forEach((group) => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: group, start: 'top 82%', once: true },
        });
        group
          .querySelectorAll('[data-lp-count]')
          .forEach((element, index) => countUp(element, timeline, index * 0.08));
      });

      // ── Grouped children ────────────────────────────────────────────────
      gsap.utils.toArray('[data-lp-stagger]').forEach((group) => {
        gsap.from(group.children, {
          opacity: 0,
          y: 20,
          duration: 0.85,
          stagger: 0.07,
          ease,
          scrollTrigger: { trigger: group, start: 'top 85%', once: true },
        });
      });

      // ── The two dark panels ─────────────────────────────────────────────
      // These are the page's loudest moments, so they get their own move:
      // the panel settles up as a slab instead of fading like a card.
      gsap.utils.toArray('[data-lp-panel]').forEach((panel) => {
        gsap.from(panel, {
          opacity: 0,
          y: 34,
          scale: 0.985,
          duration: 1.1,
          ease,
          scrollTrigger: { trigger: panel, start: 'top 84%', once: true },
        });
      });

      // ── Depth ───────────────────────────────────────────────────────────
      // A small counter-scroll on the shell so the fold has parallax without
      // the page feeling like it is sliding apart. Desktop only: on a phone
      // it costs scroll performance and buys nothing.
      const parallax = gsap.matchMedia();
      parallax.add('(min-width: 1024px)', () => {
        gsap.to('[data-lp-parallax]', {
          yPercent: -3.5,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-lp-shell]',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      });

      // ── Sticky nav ──────────────────────────────────────────────────────
      const nav = document.querySelector('[data-lp-nav]');
      if (nav) {
        ScrollTrigger.create({
          start: 'top -72',
          end: 99999,
          onToggle: (self) => {
            nav.dataset.stuck = String(self.isActive);
          },
        });
      }

      // Fonts change metrics, which moves every trigger point. Recalculate
      // once they have landed.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      // Failsafe. If a trigger never resolves — a stalled refresh, a layout
      // the batch never measured — anything already on screen is shown
      // anyway. Scoped to the viewport so it rescues broken state without
      // firing every reveal on the page at once.
      gsap.delayedCall(3, () => {
        document
          .querySelectorAll('[data-lp-fade],[data-lp-rise]')
          .forEach((element) => {
            if (Number(getComputedStyle(element).opacity) > 0.99) return;
            const box = element.getBoundingClientRect();
            if (box.top < window.innerHeight && box.bottom > 0) {
              gsap.to(element, { opacity: 1, y: 0, duration: 0.4 });
            }
          });
      });
    });

    return () => ctx.revert();
  }, []);

  return null;
}

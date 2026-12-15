import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Reveals editorial sections as they enter the viewport. One reveal per
 * section; inner content travels with its container. Static and reduced-motion
 * users get the fully visible state immediately.
 */
export function useScrollReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pending = new Set<HTMLElement>();

    const show = (node: HTMLElement) => {
      node.classList.add('is-visible');
      pending.delete(node);
    };

    const collect = () => {
      document.querySelectorAll<HTMLElement>('.reveal-scroll').forEach(node => {
        if (!node.classList.contains('is-visible')) pending.add(node);
      });
      check();
    };

    // A scroll fallback also catches sections jumped past in a single frame.
    const check = () => {
      const limit = window.innerHeight * 0.9;
      pending.forEach(node => {
        if (node.getBoundingClientRect().top < limit) show(node);
      });
    };

    if (reduced || typeof IntersectionObserver === 'undefined') {
      collect();
      pending.forEach(show);
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) show(entry.target as HTMLElement);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

    const watch = () => {
      collect();
      pending.forEach(node => {
        if (!node.dataset.observed) {
          node.dataset.observed = 'true';
          observer.observe(node);
        }
      });
    };

    watch();
    const mutations = new MutationObserver(watch);
    mutations.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', check, { passive: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('scroll', check);
    };
  }, [pathname]);
}

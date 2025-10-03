import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// let debounceTimer: NodeJS.Timeout;

// export const handleDebounce = (
//   value: string,
//   delay: number,
//   callback: (value: string) => void
// ) => {
//   if (debounceTimer) clearTimeout(debounceTimer);

//   debounceTimer = setTimeout(() => {
//     callback(value);
//   }, delay);
// };
import { useCallback } from 'react';

export const useSmoothScroll = () => {
  const scrollToTop = useCallback((containerSelector?: string, onComplete?: () => void) => {
    const container = containerSelector
      ? document.querySelector(containerSelector) as HTMLElement
      : null;

    const scrollElement = container || window;
    const isWindow = !container;

    // Get current scroll position
    const startScroll = isWindow
      ? window.pageYOffset || document.documentElement.scrollTop
      : container!.scrollTop;

    if (startScroll === 0) {
      // Already at top
      if (onComplete) onComplete();
      return;
    }

    const startTime = performance.now();
    const duration = 600;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentScroll = startScroll * (1 - easeOutCubic);

      if (isWindow) {
        window.scrollTo(0, currentScroll);
      } else {
        container!.scrollTop = currentScroll;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(animate);
  }, []);

  const scrollToElement = useCallback((containerSelector: string | undefined, elementSelector: string, offset: number = 0, onComplete?: () => void) => {
    const container = containerSelector
      ? document.querySelector(containerSelector) as HTMLElement
      : null;

    const target = document.querySelector(elementSelector) as HTMLElement | null;
    if (!target) {
      if (onComplete) onComplete();
      return;
    }

    const isWindow = !container;

    const startScroll = isWindow
      ? window.pageYOffset || document.documentElement.scrollTop
      : container!.scrollTop;

    const computeTargetTop = () => {
      if (isWindow) {
        const rect = target.getBoundingClientRect();
        return (window.pageYOffset || document.documentElement.scrollTop) + rect.top - offset;
      } else {
        const containerRect = container!.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const deltaTop = targetRect.top - containerRect.top;
        return container!.scrollTop + deltaTop - offset;
      }
    };

    const rawTarget = computeTargetTop();

    const maxScrollable = isWindow
      ? (document.documentElement.scrollHeight - window.innerHeight)
      : (container!.scrollHeight - container!.clientHeight);

    const targetScroll = Math.max(0, Math.min(maxScrollable, rawTarget));

    if (Math.abs(startScroll - targetScroll) < 1) {
      if (onComplete) onComplete();
      return;
    }

    const distance = targetScroll - startScroll;
    const startTime = performance.now();
    const duration = 600;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentScroll = startScroll + distance * easeOutCubic;

      if (isWindow) {
        window.scrollTo(0, currentScroll);
      } else {
        container!.scrollTop = currentScroll;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(animate);
  }, []);

  return { scrollToTop, scrollToElement };
};
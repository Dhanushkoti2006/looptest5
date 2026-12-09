export type RazorpayLoadResult =
  | { loaded: true }
  | { loaded: false; reason: 'script_blocked' | 'timeout' | 'no_window' };

const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

export function isRazorpaySdkLoaded(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).Razorpay === 'function';
}

/**
 * Loads https://checkout.razorpay.com/v1/checkout.js cleanly, replacing any stale failed tag
 * and distinguishing network/ad-blocker blocks from slow timeouts.
 */
export function loadRazorpayScript(timeoutMs = 10000): Promise<RazorpayLoadResult> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve({ loaded: false, reason: 'no_window' });
  }

  if (isRazorpaySdkLoaded()) {
    return Promise.resolve({ loaded: true });
  }

  return new Promise((resolve) => {
    let settled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
    let replaceTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
      if (replaceTimer) clearTimeout(replaceTimer);
    };

    const finish = (result: RazorpayLoadResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const injectFreshScript = () => {
      if (settled) return;
      document
        .querySelectorAll<HTMLScriptElement>('script[src*="checkout.razorpay.com"]')
        .forEach((el) => el.remove());

      const fresh = document.createElement('script');
      fresh.src = RAZORPAY_SCRIPT_SRC;
      fresh.async = true;
      fresh.onload = () => {
        fresh.dataset.rzpLoaded = 'true';
        if (isRazorpaySdkLoaded()) {
          finish({ loaded: true });
        }
      };
      fresh.onerror = () => {
        fresh.dataset.rzpFailed = 'true';
        finish({ loaded: false, reason: 'script_blocked' });
      };
      document.body.appendChild(fresh);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="checkout.razorpay.com"]'
    );

    if (!existing || existing.dataset.rzpFailed === 'true') {
      injectFreshScript();
    } else {
      // Wait briefly for layout <Script> tag; if it hasn't initialized (e.g. failed earlier before mount), replace it
      existing.addEventListener(
        'load',
        () => {
          existing.dataset.rzpLoaded = 'true';
          if (isRazorpaySdkLoaded()) finish({ loaded: true });
        },
        { once: true }
      );
      existing.addEventListener(
        'error',
        () => {
          existing.dataset.rzpFailed = 'true';
          finish({ loaded: false, reason: 'script_blocked' });
        },
        { once: true }
      );

      replaceTimer = setTimeout(() => {
        if (!settled && !isRazorpaySdkLoaded()) {
          injectFreshScript();
        }
      }, 2000);
    }

    pollTimer = setInterval(() => {
      if (isRazorpaySdkLoaded()) {
        finish({ loaded: true });
      }
    }, 150);

    timeoutTimer = setTimeout(() => {
      if (isRazorpaySdkLoaded()) {
        finish({ loaded: true });
      } else {
        const current = document.querySelector<HTMLScriptElement>(
          'script[src*="checkout.razorpay.com"]'
        );
        const failed = current?.dataset.rzpFailed === 'true';
        finish({ loaded: false, reason: failed ? 'script_blocked' : 'timeout' });
      }
    }, timeoutMs);
  });
}

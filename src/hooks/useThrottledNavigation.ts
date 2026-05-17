import { useCallback, useRef } from "react";

/**
 * Returns a throttled wrapper for any navigation action.
 * Within the cooldown window (default 700ms) subsequent calls are silently ignored,
 * preventing double-tap from pushing the same route twice onto the stack.
 */
export function useThrottledNavigation(cooldownMs = 700) {
  const lastCallRef = useRef<number>(0);

  const throttle = useCallback(
    (action: () => void) => {
      const now = Date.now();
      if (now - lastCallRef.current < cooldownMs) return;
      lastCallRef.current = now;
      action();
    },
    [cooldownMs]
  );

  return throttle;
}

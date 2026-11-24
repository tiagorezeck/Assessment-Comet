import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAssessmentTimerOptions {
  maxSeconds: number;
  minElapsedSeconds: number;
  active: boolean;
  onExpire?: () => void;
}

export interface TimeValidationResult {
  valid: boolean;
  elapsedSeconds: number;
  minRequiredSeconds: number;
}

export function useAssessmentTimer({
  maxSeconds,
  minElapsedSeconds,
  active,
  onExpire,
}: UseAssessmentTimerOptions) {
  const [secondsLeft, setSecondsLeft] = useState<number>(maxSeconds);
  const [expired, setExpired] = useState<boolean>(false);
  const startedAtRef = useRef<number | null>(null);
  const expiredCalledRef = useRef<boolean>(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const resetTimer = useCallback(
    (newMaxSeconds?: number) => {
      const target = typeof newMaxSeconds === 'number' ? newMaxSeconds : maxSeconds;
      startedAtRef.current = active ? Date.now() : null;
      expiredCalledRef.current = false;
      setExpired(false);
      setSecondsLeft(target);
    },
    [maxSeconds, active]
  );

  useEffect(() => {
    if (!active) {
      startedAtRef.current = null;
      expiredCalledRef.current = false;
      setExpired(false);
      setSecondsLeft(maxSeconds);
      return;
    }

    if (!startedAtRef.current) {
      startedAtRef.current = Date.now();
    }
    const initialElapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
    setExpired(false);
    setSecondsLeft(Math.max(0, maxSeconds - initialElapsed));
    expiredCalledRef.current = false;

    const interval = setInterval(() => {
      if (!startedAtRef.current) return;
      const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
      const remaining = Math.max(0, maxSeconds - elapsed);
      setSecondsLeft(remaining);

      if (remaining <= 0 && !expiredCalledRef.current) {
        expiredCalledRef.current = true;
        setExpired(true);
        clearInterval(interval);
        if (onExpireRef.current) onExpireRef.current();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [active, maxSeconds]);

  const getElapsedSeconds = useCallback((): number => {
    if (!startedAtRef.current) return 0;
    return Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000));
  }, []);

  const validateCompletionTime = useCallback(
    (customMinSeconds?: number): TimeValidationResult => {
      const elapsedSeconds = getElapsedSeconds();
      const threshold = typeof customMinSeconds === 'number' ? customMinSeconds : minElapsedSeconds;
      return {
        valid: elapsedSeconds >= threshold,
        elapsedSeconds,
        minRequiredSeconds: threshold,
      };
    },
    [getElapsedSeconds, minElapsedSeconds]
  );

  return {
    secondsLeft,
    expired,
    getElapsedSeconds,
    validateCompletionTime,
    resetTimer,
  };
}

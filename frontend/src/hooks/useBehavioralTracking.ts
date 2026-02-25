import { useState, useEffect, useRef, useCallback } from 'react';

export interface BehavioralData {
  tabSwitchCount: number;
  elapsedSeconds: number;
  focusScore: number; // 0-100
  suspicionLevel: 'Low' | 'Moderate' | 'High';
  suspicionScore: number; // 0-10
  observations: string[];
}

export function useBehavioralTracking(isActive: boolean) {
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeOnPage, setTimeOnPage] = useState(0);
  const startTimeRef = useRef(Date.now());
  const lastVisibleRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Track tab switches via Page Visibility API
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        lastVisibleRef.current = Date.now();
        setTabSwitchCount(prev => prev + 1);
      } else {
        const hiddenDuration = Date.now() - lastVisibleRef.current;
        // Only count as significant if hidden for more than 1 second
        if (hiddenDuration < 1000) {
          setTabSwitchCount(prev => Math.max(0, prev - 1));
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isActive]);

  // Track elapsed time
  useEffect(() => {
    if (!isActive) return;

    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const now = Date.now();
      const total = Math.floor((now - startTimeRef.current) / 1000);
      setElapsedSeconds(total);

      if (!document.hidden) {
        setTimeOnPage(prev => prev + 1);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const focusScore = elapsedSeconds > 0
    ? Math.round((timeOnPage / elapsedSeconds) * 100)
    : 100;

  const getSuspicionLevel = (switches: number): 'Low' | 'Moderate' | 'High' => {
    if (switches <= 2) return 'Low';
    if (switches <= 6) return 'Moderate';
    return 'High';
  };

  const getSuspicionScore = (switches: number, focus: number): number => {
    let score = 0;
    if (switches > 2) score += Math.min(switches - 2, 5);
    if (focus < 70) score += Math.floor((70 - focus) / 10);
    return Math.min(score, 10);
  };

  const suspicionLevel = getSuspicionLevel(tabSwitchCount);
  const suspicionScore = getSuspicionScore(tabSwitchCount, focusScore);

  const getObservations = (): string[] => {
    const obs: string[] = [];
    if (tabSwitchCount > 0) {
      obs.push(`The candidate switched tabs or minimized the window ${tabSwitchCount} time${tabSwitchCount !== 1 ? 's' : ''} during the session.`);
    }
    if (focusScore < 80 && elapsedSeconds > 30) {
      obs.push(`Focus score was ${focusScore}%, indicating the candidate was away from the interview window for portions of the session.`);
    }
    if (tabSwitchCount === 0 && focusScore >= 90) {
      obs.push('The candidate maintained consistent focus throughout the session with no tab switches detected.');
    }
    return obs;
  };

  const getBehavioralData = useCallback((): BehavioralData => ({
    tabSwitchCount,
    elapsedSeconds,
    focusScore,
    suspicionLevel,
    suspicionScore,
    observations: getObservations(),
  }), [tabSwitchCount, elapsedSeconds, focusScore, suspicionLevel, suspicionScore]);

  return {
    tabSwitchCount,
    elapsedSeconds,
    focusScore,
    suspicionLevel,
    suspicionScore,
    getBehavioralData,
  };
}

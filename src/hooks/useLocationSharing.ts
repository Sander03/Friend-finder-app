import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { distanceMeters, isExpired, type LatLng } from '../lib/geo';
import { canWatchPosition, isLocationOff, watchPosition, type LocationProblem } from '../lib/location';
import { shouldUpload, type LastUpload } from '../lib/sharing';
import { shareLocation, subscribeToGroup } from '../services/groupService';
import { useGroups } from '../state/GroupContext';

const REFRESH_EVERY_MS = 30_000;
const CHECK_ACCESS_EVERY_MS = 2_000;
const MAX_DISTANCE_FROM_DEMO_M = 3000;

const isFarFromDemo = (center: LatLng | null, position: LatLng) =>
  center !== null && distanceMeters(center, position) > MAX_DISTANCE_FROM_DEMO_M;

export function useLocationSharing(enabled: boolean): LocationProblem | null {
  const { group, myMemberId, refreshMembers, setRealPosition } = useGroups();
  const [problem, setProblem] = useState<LocationProblem | null>(null);
  const [attempt, setAttempt] = useState(0);
  const lastUpload = useRef<LastUpload | null>(null);

  useEffect(() => {
    if (group === null) return;
    const refresh = () => void refreshMembers();
    const unsubscribe = subscribeToGroup(group.id, refresh);
    const timer = setInterval(refresh, REFRESH_EVERY_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      unsubscribe();
      clearInterval(timer);
      appState.remove();
    };
  }, [group, refreshMembers]);

  useEffect(() => {
    if (group === null) return;
    setProblem(null);
    if (!enabled) {
      setRealPosition(null);
      lastUpload.current = null;
      return;
    }

    return watchPosition(
      (position) => {
        setProblem(null);
        setRealPosition(position);
        if (myMemberId === null || isFarFromDemo(group.center, position) || isExpired(group.endsAt)) return;

        const now = Date.now();
        if (!shouldUpload(lastUpload.current, position, now)) return;
        const upload: LastUpload = { at: now, lat: position.lat, lng: position.lng, failed: false };
        lastUpload.current = upload;
        shareLocation({ id: myMemberId, groupId: group.id }, position).catch(() => {
          upload.failed = true;
        });
      },
      (reason) => {
        setProblem(reason);
        setRealPosition(null);
      },
    );
  }, [group, enabled, myMemberId, setRealPosition, attempt]);

  useEffect(() => {
    if (group === null || !enabled || problem !== null) return;
    let stopped = false;
    const timer = setInterval(async () => {
      if (!(await isLocationOff()) || stopped) return;
      setProblem('off');
      setRealPosition(null);
    }, CHECK_ACCESS_EVERY_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [group, enabled, problem, setRealPosition]);

  useEffect(() => {
    if (problem === null) return;
    let wasBlocked = false;
    let stopped = false;
    const check = async () => {
      const possible = await canWatchPosition();
      if (stopped) return;
      if (!possible) wasBlocked = true;
      else if (wasBlocked) setAttempt((n) => n + 1);
    };
    void check();
    const timer = setInterval(() => void check(), CHECK_ACCESS_EVERY_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [problem]);

  return problem;
}

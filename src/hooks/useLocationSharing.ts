import { useEffect, useRef, useState } from 'react';
import { distanceMeters, type LatLng } from '../lib/geo';
import { watchPosition, type PermissionState } from '../lib/location';
import { shareLocation, stopSharing, subscribeToGroup } from '../services/groupService';
import { useGroups } from '../state/GroupContext';

const UPLOAD_EVERY_MS = 15_000;
const UPLOAD_STILL_EVERY_MS = 60_000;
const UPLOAD_AFTER_METERS = 5;
const MAX_DISTANCE_FROM_DEMO_M = 3000;

const isFarFromDemo = (center: LatLng | null, position: LatLng) =>
  center !== null && distanceMeters(center, position) > MAX_DISTANCE_FROM_DEMO_M;

export function useLocationSharing(enabled: boolean): PermissionState {
  const { group, myMemberId, refreshMembers, setRealPosition } = useGroups();
  const [permission, setPermission] = useState<PermissionState>('unknown');
  const lastUpload = useRef<{ at: number; lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (group === null) return;
    return subscribeToGroup(group.id, () => void refreshMembers());
  }, [group, refreshMembers]);

  useEffect(() => {
    if (group === null) return;
    if (!enabled) {
      setRealPosition(null);
      lastUpload.current = null;
      if (myMemberId !== null) void stopSharing(myMemberId).catch(() => {});
      return;
    }

    return watchPosition(
      (position) => {
        setPermission('granted');
        setRealPosition(position);
        if (myMemberId === null || isFarFromDemo(group.center, position)) return;

        const last = lastUpload.current;
        const now = Date.now();
        if (last !== null) {
          const moved = distanceMeters(last, position);
          const wait = moved === 0 ? UPLOAD_STILL_EVERY_MS : UPLOAD_EVERY_MS;
          if (now - last.at < wait && moved < UPLOAD_AFTER_METERS) return;
        }
        lastUpload.current = { at: now, lat: position.lat, lng: position.lng };
        shareLocation({ id: myMemberId, groupId: group.id }, position).catch(() => {
          lastUpload.current = null;
        });
      },
      () => {
        setPermission('denied');
        setRealPosition(null);
      },
    );
  }, [group, enabled, myMemberId, setRealPosition]);

  return permission;
}

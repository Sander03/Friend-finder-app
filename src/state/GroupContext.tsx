import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { distanceMeters, type LatLng } from '../lib/geo';
import { errorText } from '../lib/errors';
import type { Position } from '../lib/location';
import { pickGroup } from '../lib/sharing';
import { createGroup, getMembers, getMyGroups, getPlaces, joinGroup, leaveGroup } from '../services/groupService';
import type { Group, GroupDays, GroupSummary, Member, Place } from '../types/Group';

const MAX_DISTANCE_FROM_DEMO_M = 3000;

const currentGroupKey = (userId: string) => `waarbenje.group.${userId}`;

async function readCurrentGroup(userId: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(currentGroupKey(userId));
  } catch {
    return null;
  }
}

async function saveCurrentGroup(userId: string, groupId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(currentGroupKey(userId), groupId);
  } catch {
  }
}

export interface MyPosition extends LatLng {
  accuracy: number | null;
  isDemo: boolean;
}

interface GroupData {
  groups: GroupSummary[];
  group: Group | null;
  places: Place[];
  members: Member[];
  myMemberId: string | null;
  myPosition: MyPosition | null;
  realPosition: Position | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
}

interface GroupContextValue extends GroupData {
  load: (userId: string) => Promise<void>;
  refreshMembers: () => Promise<void>;
  join: (code: string, userId: string) => Promise<void>;
  create: (name: string, place: string, days: GroupDays, userId: string) => Promise<void>;
  select: (groupId: string, userId: string) => Promise<void>;
  leave: (userId: string) => Promise<void>;
  setRealPosition: (position: Position | null) => void;
  reset: () => void;
}

const initial: GroupData = {
  groups: [],
  group: null,
  places: [],
  members: [],
  myMemberId: null,
  myPosition: null,
  realPosition: null,
  status: 'idle',
  error: null,
};

function positionFor(group: Group | null, real: Position | null): MyPosition | null {
  const demo = group?.center ?? null;
  if (demo === null) return real !== null ? { ...real, isDemo: false } : null;
  if (real !== null && distanceMeters(real, demo) <= MAX_DISTANCE_FROM_DEMO_M) return { ...real, isDemo: false };
  return { ...demo, accuracy: null, isDemo: true };
}

const GroupContext = createContext<GroupContextValue | null>(null);

export function GroupProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<GroupData>(initial);
  const current = useRef<GroupData>(initial);
  const latestLoad = useRef(0);

  const set = useCallback((changes: Partial<GroupData>) => {
    current.current = { ...current.current, ...changes };
    setData(current.current);
  }, []);

  const load = useCallback(
    async (userId: string) => {
      const thisLoad = ++latestLoad.current;
      set({ status: 'loading', error: null });
      try {
        const [groups, preferred] = await Promise.all([getMyGroups(userId), readCurrentGroup(userId)]);
        if (thisLoad !== latestLoad.current) return;
        const group = pickGroup(groups, preferred);
        if (group === null) {
          set({ groups, group: null, places: [], members: [], myMemberId: null, myPosition: null, status: 'ready' });
          return;
        }
        const [places, members] = await Promise.all([getPlaces(group.id), getMembers(group.id)]);
        if (thisLoad !== latestLoad.current) return;
        const me = members.find((m) => m.userId === userId) ?? null;
        set({
          groups,
          group,
          places,
          members,
          myMemberId: me?.id ?? null,
          myPosition: positionFor(group, current.current.realPosition),
          status: 'ready',
        });
      } catch (error) {
        if (thisLoad === latestLoad.current) set({ status: 'error', error: errorText(error) });
      }
    },
    [set],
  );

  const refreshMembers = useCallback(async () => {
    const { group } = current.current;
    if (group === null) return;
    try {
      const members = await getMembers(group.id);
      if (current.current.group?.id === group.id) set({ members });
    } catch {
    }
  }, [set]);

  const join = useCallback(
    async (code: string, userId: string) => {
      await saveCurrentGroup(userId, await joinGroup(code));
      await load(userId);
    },
    [load],
  );

  const create = useCallback(
    async (name: string, place: string, days: GroupDays, userId: string) => {
      await saveCurrentGroup(userId, await createGroup(name, place, days));
      await load(userId);
    },
    [load],
  );

  const select = useCallback(
    async (groupId: string, userId: string) => {
      if (current.current.group?.id === groupId) return;
      await saveCurrentGroup(userId, groupId);
      await load(userId);
    },
    [load],
  );

  const leave = useCallback(
    async (userId: string) => {
      const { myMemberId } = current.current;
      if (myMemberId === null) return;
      await leaveGroup(myMemberId);
      await AsyncStorage.removeItem(currentGroupKey(userId)).catch(() => {});
      await load(userId);
    },
    [load],
  );

  const setRealPosition = useCallback(
    (position: Position | null) => {
      if (position !== null && position === current.current.realPosition) return;
      set({ realPosition: position, myPosition: positionFor(current.current.group, position) });
    },
    [set],
  );

  const reset = useCallback(() => {
    latestLoad.current += 1;
    set(initial);
  }, [set]);

  const value = useMemo(
    () => ({ ...data, load, refreshMembers, join, create, select, leave, setRealPosition, reset }),
    [data, load, refreshMembers, join, create, select, leave, setRealPosition, reset],
  );

  return <GroupContext.Provider value={value}>{children}</GroupContext.Provider>;
}

export function useGroups(): GroupContextValue {
  const context = useContext(GroupContext);
  if (context === null) throw new Error('useGroups moet binnen een GroupProvider gebruikt worden');
  return context;
}

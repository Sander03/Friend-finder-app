import { beforeEach, describe, expect, it } from 'vitest';
import { RELOCK_AFTER_MS, useLockStore } from '../src/state/useLockStore';

beforeEach(() => useLockStore.setState({ locked: true, backgroundSince: null }));

describe('useLockStore', () => {
  it('start vergrendeld', () => {
    expect(useLockStore.getState().locked).toBe(true);
  });

  it('ontgrendelt', () => {
    useLockStore.getState().unlock();
    expect(useLockStore.getState().locked).toBe(false);
  });

  it('blijft open na kort op de achtergrond', () => {
    const store = useLockStore.getState();
    store.unlock();
    store.wentToBackground(1_000);
    store.cameToForeground(1_000 + RELOCK_AFTER_MS - 1);
    expect(useLockStore.getState().locked).toBe(false);
  });

  it('vergrendelt na 30 seconden op de achtergrond', () => {
    const store = useLockStore.getState();
    store.unlock();
    store.wentToBackground(1_000);
    store.cameToForeground(1_000 + RELOCK_AFTER_MS);
    expect(useLockStore.getState().locked).toBe(true);
  });

  it('telt vanaf het eerste moment op de achtergrond', () => {
    const store = useLockStore.getState();
    store.unlock();
    store.wentToBackground(1_000);
    store.wentToBackground(20_000);
    store.cameToForeground(1_000 + RELOCK_AFTER_MS);
    expect(useLockStore.getState().locked).toBe(true);
  });
});

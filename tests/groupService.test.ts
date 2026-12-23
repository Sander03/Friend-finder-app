import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
let finishUpload: () => void = () => {};
let memberIds: string[] = [];

vi.mock('../src/lib/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      upsert: () => ({
        abortSignal: () => {
          calls.push('versturen');
          return new Promise((resolve) => {
            finishUpload = () => resolve({ error: null });
          });
        },
      }),
      select: () => ({ eq: () => ({ abortSignal: async () => ({ data: memberIds.map((id) => ({ id })), error: null }) }) }),
      delete: () => ({
        in: (_column: string, ids: string[]) => ({
          abortSignal: async () => {
            calls.push(`${table} wissen: ${ids.join(', ')}`);
            return { error: null };
          },
        }),
      }),
    }),
  },
}));

const { shareLocation, stopSharing } = await import('../src/services/groupService');

beforeEach(() => {
  calls.length = 0;
  memberIds = ['lid-1', 'lid-2'];
});

describe('stopSharing', () => {
  it('wist je locatie in al je groepen', async () => {
    await stopSharing('ik');
    expect(calls).toEqual(['locations wissen: lid-1, lid-2']);
  });

  it('wacht op een locatie die nog onderweg is, zodat ze niet achterblijft', async () => {
    const upload = shareLocation({ id: 'lid-1', groupId: 'g' }, { lat: 50, lng: 4, accuracy: 5 });
    const stop = stopSharing('ik');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(calls).toEqual(['versturen']);
    finishUpload();
    await Promise.all([upload, stop]);
    expect(calls).toEqual(['versturen', 'locations wissen: lid-1, lid-2']);
  });
});

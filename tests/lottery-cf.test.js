/**
 * Tests for Cloudflare Pages Functions Lottery Service (functions/_lib/lottery.js)
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { handleLotteryResults, setLotteryResults } from '../functions/_lib/lottery.js';

function createMockKV(initial = {}) {
  const store = { ...initial };
  const putCalls = [];
  return {
    store,
    putCalls,
    async get(key, opts) {
      const raw = store[key];
      if (raw === undefined) return null;
      if (opts && opts.type === 'json') {
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      }
      return typeof raw === 'string' ? raw : JSON.stringify(raw);
    },
    async put(key, val, opts) {
      store[key] = val;
      putCalls.push({ key, val, opts });
    },
  };
}

describe('Cloudflare Lottery Service', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('GLO offline')));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns 2026-12-01 seed and persists with >= 15d TTL when KV is empty', async () => {
    const kv = createMockKV();
    const res = await handleLotteryResults({ env: { STARVIA_KV: kv } });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.date).toBe('2026-12-01');
    expect(data.firstPrize).toBe('272375');
    expect(data._source).toBe('hardcoded');
    expect(kv.putCalls.length).toBe(1);
    expect(kv.putCalls[0].opts.expirationTtl).toBeGreaterThanOrEqual(15 * 86400);
    expect(kv.putCalls[0].opts.expirationTtl).toBe(1728000);
  });

  it('upgrades stale KV draw (2026-07-16) to newer seed (2026-12-01)', async () => {
    const kv = createMockKV({
      'lottery:results': JSON.stringify({
        available: true,
        date: '2026-07-16',
        displayDate: { date: '16', month: '07', year: '2026' },
        firstPrize: '639214',
      }),
    });

    const res = await handleLotteryResults({ env: { STARVIA_KV: kv } });
    const data = await res.json();

    expect(data.date).toBe('2026-12-01');
    expect(data.firstPrize).toBe('272375');
    expect(data._source).toBe('seed-upgraded');
    expect(kv.putCalls.length).toBe(1);
    expect(kv.putCalls[0].opts.expirationTtl).toBe(1728000);
  });

  it('preserves newer draw stored in KV (2026-12-16)', async () => {
    const kv = createMockKV({
      'lottery:results': JSON.stringify({
        available: true,
        date: '2026-12-16',
        displayDate: { date: '16', month: '12', year: '2026' },
        firstPrize: '999888',
      }),
    });

    const res = await handleLotteryResults({ env: { STARVIA_KV: kv } });
    const data = await res.json();

    expect(data.date).toBe('2026-12-16');
    expect(data.firstPrize).toBe('999888');
    expect(data._source).toBe('kv');
    expect(kv.putCalls.length).toBe(0);
  });

  it('setLotteryResults stores manual results with 20-day TTL (1728000s)', async () => {
    const kv = createMockKV();
    const payload = {
      available: true,
      date: '2026-12-16',
      displayDate: { date: '16', month: '12', year: '2026' },
      firstPrize: '112233',
      last3f: ['111', '222'],
      last3b: ['333', '444'],
      last2: ['55'],
    };

    const res = await setLotteryResults({ env: { STARVIA_KV: kv } }, payload);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.firstPrize).toBe('112233');
    expect(kv.putCalls.length).toBe(1);
    expect(kv.putCalls[0].opts.expirationTtl).toBe(1728000);
  });
});

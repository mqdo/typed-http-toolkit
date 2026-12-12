import { describe, it, expect } from 'vitest';
import { parseWebhook } from '../src/webhook.js';

describe('parseWebhook', () => {
  it('accepts a valid order.created event', () => {
    const r = parseWebhook({ type: 'order.created', id: 'evt_1', orderId: 'o_1', total: 49 });
    expect(r.ok).toBe(true);
  });
  it('rejects null with a clear error', () => {
    const r = parseWebhook(null);
    expect(r.ok).toBe(false);
  });
  it('rejects an unknown type and names it', () => {
    const r = parseWebhook({ type: 'invoice.voided', id: 'evt_3' });
    expect(r).toEqual({ ok: false, error: 'invoice.voided not implemented' });
  });
  it('rejects total as a string and names the field', () => {
    const r = parseWebhook({ type: 'order.created', id: 'evt_1', orderId: 'o_1', total: '49' });
    expect(r).toEqual({ ok: false, error: 'field "total" must be a number' });
  });
  it('accepts a valid customer.deleted event', () => {
    const r = parseWebhook({ type: 'customer.deleted', id: 'evt_4', customerId: 'c_1' });
    expect(r.ok).toBe(true);
  });
  it('says "must be a string" when id is a number', () => {
    const r = parseWebhook({ "type": "order.created", "id": 50123, "orderId": "o_88", "total": 49 });                  // the customer's payload from the ticket
    expect(r).toEqual({ ok: false, error: 'field "id" must be a string' }); // the message it SHOULD give
  });
});
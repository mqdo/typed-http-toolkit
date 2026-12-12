export type WebhookEvent =
  | { type: 'order.created'; id: string; orderId: string; total: number }
  | { type: 'customer.deleted'; id: string; customerId: string };

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function parseWebhook(payload: unknown): ParseResult<WebhookEvent> {
  if (typeof payload !== 'object' || payload === null) return { ok: false, error: 'payload must be an object' };
  const p = payload as Record<string, unknown>;
  switch (p.type) {
    case 'order.created':
      if (typeof p.id !== 'string') return { ok: false, error: 'field "id" must be a string' };
      if (typeof p.orderId !== 'string') return { ok: false, error: 'field "orderId" must be a string' };
      if (typeof p.total !== 'number') return { ok: false, error: 'field "total" must be a number' };
      return { ok: true, value: p as WebhookEvent };
    case 'customer.deleted':
      if (typeof p.id !== 'string') return { ok: false, error: 'field "id" must be a string' };
      if (typeof p.customerId !== 'string') return { ok: false, error: 'field "customerId" must be a string' };
      return { ok: true, value: p as WebhookEvent };
    default:
      return { ok: false, error: `${p.type} not implemented` };
  }
}
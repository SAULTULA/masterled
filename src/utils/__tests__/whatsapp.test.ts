import { describe, expect, it } from 'vitest';
import { MASTER_LED_INITIAL_TICKETS, MASTER_LED_TENANT } from '../../data/masterLedSeed';
import {
  buildInquiryWhatsAppMessage,
  buildStatusReplyWhatsAppMessage,
  buildWhatsAppUrl,
  formatPhoneForWhatsApp,
} from '../whatsapp';

describe('whatsapp utils', () => {
  it('normalizes Argentine local mobile numbers to 549 format', () => {
    expect(formatPhoneForWhatsApp('11-4455-6677')).toBe('5491144556677');
    expect(formatPhoneForWhatsApp('011 4455 6677')).toBe('5491144556677');
    expect(formatPhoneForWhatsApp('+54 9 11 4455-6677')).toBe('5491144556677');
  });

  it('builds structured inquiry message with ticket code and answers', () => {
    const ticket = MASTER_LED_INITIAL_TICKETS[0];
    const msg = buildInquiryWhatsAppMessage(MASTER_LED_TENANT, ticket);
    expect(msg).toContain('#ML-101');
    expect(msg).toContain('Silvana E. Rode');
    expect(msg).toContain('Philips');
    expect(msg).toContain('32 pulgadas LED');
  });

  it('builds status reply message for ready tickets including address', () => {
    const readyTicket = MASTER_LED_INITIAL_TICKETS[3];
    const msg = buildStatusReplyWhatsAppMessage(MASTER_LED_TENANT, readyTicket);
    expect(msg).toContain('Gustavo Gimenez');
    expect(msg).toContain('#ML-104');
    expect(msg).toContain('LISTO para retirar');
    expect(msg).toContain('San Francisco Solano');
    expect(msg).toContain('$85.000');
  });

  it('creates valid wa.me URL', () => {
    const url = buildWhatsAppUrl('11-5566-7788', 'Hola mundo');
    expect(url).toBe('https://wa.me/5491155667788?text=Hola%20mundo');
  });
});

import { describe, expect, it } from 'vitest';
import { CATEGORY_PRESETS } from '../presets';
import { MASTER_LED_INITIAL_TICKETS, MASTER_LED_TENANT } from '../masterLedSeed';

describe('CATEGORY_PRESETS & MASTER_LED_TENANT', () => {
  it('defines all four service categories with at least one form step', () => {
    const keys = Object.keys(CATEGORY_PRESETS) as Array<keyof typeof CATEGORY_PRESETS>;
    expect(keys).toEqual(['tv_electronics', 'ac_hvac', 'mobile_pc', 'general_service']);

    for (const key of keys) {
      expect(CATEGORY_PRESETS[key].formSchema.length).toBeGreaterThan(0);
    }
  });

  it('configures Master Led Service TV seed with Solano address and real tickets', () => {
    expect(MASTER_LED_TENANT.slug).toBe('masterled');
    expect(MASTER_LED_TENANT.address).toContain('Solano');
    expect(MASTER_LED_INITIAL_TICKETS.length).toBeGreaterThanOrEqual(4);
    expect(MASTER_LED_INITIAL_TICKETS.some((t) => t.status === 'pending')).toBe(true);
  });
});

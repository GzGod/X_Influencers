import { describe, expect, it } from 'vitest';
import { normalizeXapiProfile, normalizeXapiRelationshipUsers } from '../lib/xapi-normalizers';

describe('normalizeXapiProfile', () => {
  it('maps xapi twitter profile payload into graph node fields', () => {
    const result = normalizeXapiProfile({
      data: {
        screen_name: 'sama',
        name: 'Sam Altman',
        description: 'building agents and AGI',
        avatar: 'https://example.com/sama.jpg',
        created_at: 'Wed Jul 05 14:42:11 +0000 2006',
        followers_count: 100,
        friends_count: 50,
      },
    });

    expect(result?.id).toBe('sama');
    expect(result?.handle).toBe('sama');
    expect(result?.bio).toContain('agents');
    expect(result?.followers).toBe(100);
    expect(result?.imageUrl).toBe('https://example.com/sama.jpg');
  });
});

describe('normalizeXapiRelationshipUsers', () => {
  it('maps users array into graph edges candidates', () => {
    const result = normalizeXapiRelationshipUsers({
      data: {
        users: [
          { screen_name: 'alpha' },
          { screen_name: 'beta' },
          { screen_name: '' },
        ],
      },
    });

    expect(result).toEqual(['alpha', 'beta']);
  });
});

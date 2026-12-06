import { describe, expect, it } from 'vitest';
import { AVATAR_RECIPE_MAX_LENGTH, JoinOptions, NAME_MAX_LENGTH } from './joinOptions.ts';

describe('JoinOptions', () => {
  it('accepts a valid name and trims it', () => {
    const result = JoinOptions.parse({ name: '  Alex  ', avatar: '{}' });
    expect(result).toEqual({ name: 'Alex', avatar: '{}' });
  });

  it('defaults avatar to an empty string', () => {
    expect(JoinOptions.parse({ name: 'Sam' }).avatar).toBe('');
  });

  it('accepts unicode names', () => {
    expect(JoinOptions.safeParse({ name: 'Zoë 🎮' }).success).toBe(true);
  });

  it('strips unknown keys', () => {
    expect(JoinOptions.parse({ name: 'Sam', admin: true })).not.toHaveProperty('admin');
  });

  it('accepts a name at exactly the max length', () => {
    expect(JoinOptions.safeParse({ name: 'x'.repeat(NAME_MAX_LENGTH) }).success).toBe(true);
  });

  it.each([
    ['missing name', {}],
    ['non-string name', { name: 42 }],
    ['empty name', { name: '' }],
    ['whitespace-only name', { name: '   ' }],
    ['over-length name', { name: 'x'.repeat(NAME_MAX_LENGTH + 1) }],
    ['newline in name', { name: 'a\nb' }],
    ['NUL in name', { name: 'a\u0000b' }],
    ['zero-width space in name', { name: 'a​b' }],
    ['bidi override in name', { name: 'a‮b' }],
    ['over-length avatar', { name: 'Sam', avatar: 'x'.repeat(AVATAR_RECIPE_MAX_LENGTH + 1) }],
    ['null options', null],
  ])('rejects %s', (_label, input) => {
    expect(JoinOptions.safeParse(input).success).toBe(false);
  });
});

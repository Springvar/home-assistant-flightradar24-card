import { describe, it, expect } from 'vitest';
import { normalizeUrl } from '../../../utils/url';

describe('normalizeUrl', () => {
    it('returns undefined for non-string values', () => {
        expect(normalizeUrl(undefined)).toBeUndefined();
        expect(normalizeUrl(null)).toBeUndefined();
        expect(normalizeUrl(42)).toBeUndefined();
    });

    it('returns undefined for empty or whitespace-only values', () => {
        expect(normalizeUrl('')).toBeUndefined();
        expect(normalizeUrl('   ')).toBeUndefined();
    });

    it('leaves valid http and https URLs unchanged', () => {
        expect(normalizeUrl('https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
        expect(normalizeUrl('http://example.com/photo.jpg')).toBe('http://example.com/photo.jpg');
    });

    it('collapses a duplicated scheme', () => {
        expect(normalizeUrl('https:https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
        expect(normalizeUrl('https://https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
        expect(normalizeUrl('http:https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
    });

    it('collapses more than two duplicated schemes', () => {
        expect(normalizeUrl('https:https://https://https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
    });

    it('upgrades protocol-relative URLs', () => {
        expect(normalizeUrl('//example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
    });

    it('trims surrounding whitespace', () => {
        expect(normalizeUrl('  https://example.com/photo.jpg  ')).toBe('https://example.com/photo.jpg');
    });
});

import { describe, it, expect } from 'vitest';
import { renderFlight } from '../../../render/flight';
import { templateConfig } from '../../../config/templateConfig';
import { createMockCardState } from '../../fixtures/cardState';
import { createMockFlight } from '../../fixtures/flights';
import type { CardState } from '../../../types/cardState';
import type { Flight } from '../../../types/flight';

const sideviewUrl = 'https://www.flightradar24.com/static/images/sideviews/thumbnails/C172.jpg';

function renderPhoto(aircraftPhotoSmall?: string): HTMLDivElement {
    const flight = createMockFlight({ aircraft_photo_small: aircraftPhotoSmall });
    const state = createMockCardState({
        flights: [flight],
        templates: { ...templateConfig }
    }) as unknown as CardState;

    return renderFlight(state, flight as Flight);
}

describe('renderFlight', () => {
    it('normalizes a duplicated https scheme in the aircraft photo URL', () => {
        const element = renderPhoto(`https:${sideviewUrl}`);

        expect(element.querySelector('img')?.getAttribute('src')).toBe(sideviewUrl);
    });

    it('normalizes a duplicated scheme with slashes', () => {
        const element = renderPhoto(`https://${sideviewUrl}`);

        expect(element.querySelector('img')?.getAttribute('src')).toBe(sideviewUrl);
    });

    it('upgrades a protocol-relative aircraft photo URL', () => {
        const element = renderPhoto(sideviewUrl.replace('https:', ''));

        expect(element.querySelector('img')?.getAttribute('src')).toBe(sideviewUrl);
    });

    it('leaves a valid aircraft photo URL unchanged', () => {
        const element = renderPhoto(sideviewUrl);

        expect(element.querySelector('img')?.getAttribute('src')).toBe(sideviewUrl);
    });

    it('omits the image when there is no aircraft photo', () => {
        const element = renderPhoto(undefined);

        expect(element.querySelector('img')).toBeNull();
    });
});

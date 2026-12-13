import { describe, expect, test } from 'vitest';
import { MapConfigError, OSM_ATTRIBUTION, resolveBasemap } from '../../../web/src/map/basemap';

// TC-18 (T-20, Refs #15): basemap config — osm without key; organization tiles only by configuration; unknown → error.
describe('resolveBasemap (TC-18)', () => {
  test('osm gives the OSM tile URL and attribution, with no key', () => {
    const b = resolveBasemap({ basemap: 'osm' });
    expect(b.urlTemplate).toBe('https://tile.openstreetmap.org/{level}/{col}/{row}.png');
    expect(b.attribution).toBe(OSM_ATTRIBUTION);
    expect(JSON.stringify(b).toLowerCase()).not.toMatch(/key|token/);
  });

  test('an organization tile service comes only from configuration', () => {
    const b = resolveBasemap({ basemap: 'custom', tileUrl: 'https://gis.example.org/tiles/{level}/{row}/{col}', attribution: 'Org GIS' });
    expect(b).toEqual({ urlTemplate: 'https://gis.example.org/tiles/{level}/{row}/{col}', attribution: 'Org GIS' });
  });

  test.each([
    [{ basemap: 'esri-streets' }],
    [{ basemap: '' }],
    [{ basemap: 'custom', attribution: 'x' }],
    [{ basemap: 'custom', tileUrl: 'http://insecure/{level}/{col}/{row}', attribution: 'x' }],
    [{ basemap: 'custom', tileUrl: 'https://a/{level}/{col}/{row}', attribution: ' ' }],
  ])('invalid settings %j are an error', (settings) => {
    expect(() => resolveBasemap(settings)).toThrow(MapConfigError);
  });
});

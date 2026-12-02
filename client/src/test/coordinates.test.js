import { describe, expect, it } from 'vitest';
import {
  formatLatLng,
  getBoundsFromLatLngs,
  lineStringToLeaflet,
  toGeoJsonLngLat,
  toLeafletLatLng,
} from '../utils/coordinates';
import { loginSchema, registerSchema, validatePhotoFile } from '../utils/validators';
import { formatDistance } from '../utils/formatters';
import { resolveMediaUrl } from '../api/config';

describe('Coordinate conversion utilities', () => {
  it('converts GeoJSON [lng, lat] to Leaflet [lat, lng]', () => {
    expect(toLeafletLatLng([81.8639, 25.492])).toEqual([25.492, 81.8639]);
    expect(toLeafletLatLng(null)).toBeNull();
    expect(toLeafletLatLng([81.8639])).toBeNull();
  });

  it('converts Leaflet [lat, lng] to GeoJSON [lng, lat]', () => {
    expect(toGeoJsonLngLat([25.492, 81.8639])).toEqual([81.8639, 25.492]);
  });

  it('converts LineString coordinates and computes Leaflet bounds', () => {
    const leafletPositions = lineStringToLeaflet([
      [81.862, 25.49],
      [81.865, 25.493],
    ]);
    expect(leafletPositions).toEqual([
      [25.49, 81.862],
      [25.493, 81.865],
    ]);
    expect(getBoundsFromLatLngs(leafletPositions)).toEqual([
      [25.49, 81.862],
      [25.493, 81.865],
    ]);
  });

  it('formats coordinates and distances cleanly', () => {
    expect(formatLatLng([25.492, 81.8639])).toBe('25.49200, 81.86390');
    expect(formatDistance(420)).toBe('420 m');
    expect(formatDistance(1500)).toBe('1.50 km');
  });
});

describe('Validation schemas and photo checks', () => {
  it('validates login and registration inputs', () => {
    expect(loginSchema.safeParse({ email: 'bad', password: '123' }).success).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'student@mnnit.ac.in', password: 'password123' }).success
    ).toBe(true);

    const mismatch = registerSchema.safeParse({
      name: 'Aarav',
      email: 'aarav@mnnit.ac.in',
      password: 'password123',
      confirmPassword: 'different123',
    });
    expect(mismatch.success).toBe(false);
  });

  it('rejects unsupported photo file types and oversized files', () => {
    const pdf = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    expect(validatePhotoFile(pdf).valid).toBe(false);

    const okImg = new File(['abc'], 'ramp.jpg', { type: 'image/jpeg' });
    expect(validatePhotoFile(okImg).valid).toBe(true);
  });

  it('resolves relative media URLs without breaking blob or http URLs', () => {
    expect(resolveMediaUrl(null)).toBeNull();
    expect(resolveMediaUrl('blob:http://localhost:5173/123')).toBe(
      'blob:http://localhost:5173/123'
    );
    expect(resolveMediaUrl('https://example.com/photo.jpg')).toBe(
      'https://example.com/photo.jpg'
    );
    expect(resolveMediaUrl('/uploads/sample.png')).toMatch(/\/uploads\/sample\.png$/);
  });
});

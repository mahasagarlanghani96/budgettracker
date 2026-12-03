import { describe, it, expect } from 'vitest';
import { SPORT_TYPES, getSportType, getSportIcon, getSportColor } from '@/lib/constants/sport-types';

// --- FIN-QA-0110: Sport type definitions ---

describe('FIN-QA-0110: SPORT_TYPES array completeness', () => {
  it('has at least 10 sport types', () => {
    expect(SPORT_TYPES.length).toBeGreaterThanOrEqual(10);
  });

  it.each(SPORT_TYPES.map((s) => [s.value, s]))(
    '%s has all required fields',
    (_value, sport) => {
      expect(typeof sport.value).toBe('string');
      expect(sport.value.length).toBeGreaterThan(0);
      expect(typeof sport.label).toBe('string');
      expect(sport.label.length).toBeGreaterThan(0);
      expect(typeof sport.icon).toBe('string');
      expect(sport.icon.length).toBeGreaterThan(0);
      expect(typeof sport.color).toBe('string');
      expect(sport.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  );

  it('includes Cricket', () => {
    expect(SPORT_TYPES.find((s) => s.value === 'Cricket')).toBeDefined();
  });

  it('includes Padel', () => {
    expect(SPORT_TYPES.find((s) => s.value === 'Padel')).toBeDefined();
  });

  it('includes Indoor Cricket', () => {
    expect(SPORT_TYPES.find((s) => s.value === 'Indoor Cricket')).toBeDefined();
  });

  it('includes Badminton', () => {
    expect(SPORT_TYPES.find((s) => s.value === 'Badminton')).toBeDefined();
  });

  it('includes Foosball', () => {
    expect(SPORT_TYPES.find((s) => s.value === 'Foosball')).toBeDefined();
  });

  it('includes an Other fallback', () => {
    expect(SPORT_TYPES.find((s) => s.value === 'Other')).toBeDefined();
  });
});

// --- FIN-QA-0111: getSportType returns correct type or fallback ---

describe('FIN-QA-0111: getSportType helper', () => {
  it('returns correct type for known sport', () => {
    const cricket = getSportType('Cricket');
    expect(cricket.value).toBe('Cricket');
    expect(cricket.icon).toBe('🏏');
    expect(cricket.color).toBe('#16a34a');
  });

  it('returns Padel type correctly', () => {
    const padel = getSportType('Padel');
    expect(padel.value).toBe('Padel');
    expect(padel.icon).toBe('🎾');
  });

  it('returns fallback for unknown sport', () => {
    const unknown = getSportType('Underwater Hockey');
    expect(unknown.value).toBe('Other');
    expect(unknown.icon).toBe('🏆');
    expect(unknown.color).toBe('#64748b');
  });

  it('returns fallback for empty string', () => {
    const empty = getSportType('');
    expect(empty.value).toBe('Other');
  });
});

// --- FIN-QA-0112: No duplicate sport type values ---

describe('FIN-QA-0112: Sport type uniqueness', () => {
  it('has no duplicate values', () => {
    const values = SPORT_TYPES.map((s) => s.value);
    const uniqueValues = new Set(values);
    expect(uniqueValues.size).toBe(values.length);
  });

  it('has no duplicate labels', () => {
    const labels = SPORT_TYPES.map((s) => s.label);
    const uniqueLabels = new Set(labels);
    expect(uniqueLabels.size).toBe(labels.length);
  });
});

// --- FIN-QA-0113: getSportIcon and getSportColor helpers ---

describe('FIN-QA-0113: Icon and color helpers', () => {
  it('getSportIcon returns correct emoji', () => {
    expect(getSportIcon('Badminton')).toBe('🏸');
    expect(getSportIcon('Table Tennis')).toBe('🏓');
  });

  it('getSportIcon returns fallback for unknown', () => {
    expect(getSportIcon('Unknown')).toBe('🏆');
  });

  it('getSportColor returns correct hex color', () => {
    expect(getSportColor('Badminton')).toBe('#7c3aed');
    expect(getSportColor('Foosball')).toBe('#dc2626');
  });

  it('getSportColor returns fallback for unknown', () => {
    expect(getSportColor('Unknown')).toBe('#64748b');
  });
});

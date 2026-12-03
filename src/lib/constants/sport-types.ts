export interface SportType {
  value: string;
  label: string;
  icon: string;
  color: string;
}

export const SPORT_TYPES: SportType[] = [
  { value: 'Cricket', label: 'Cricket', icon: '🏏', color: '#16a34a' },
  { value: 'Indoor Cricket', label: 'Indoor Cricket', icon: '🏟️', color: '#059669' },
  { value: 'Padel', label: 'Padel', icon: '🎾', color: '#2563eb' },
  { value: 'Badminton', label: 'Badminton', icon: '🏸', color: '#7c3aed' },
  { value: 'Foosball', label: 'Foosball', icon: '⚽', color: '#dc2626' },
  { value: 'Football', label: 'Football', icon: '🏈', color: '#ea580c' },
  { value: 'Table Tennis', label: 'Table Tennis', icon: '🏓', color: '#0891b2' },
  { value: 'Tennis', label: 'Tennis', icon: '🎾', color: '#4f46e5' },
  { value: 'Basketball', label: 'Basketball', icon: '🏀', color: '#d97706' },
  { value: 'Volleyball', label: 'Volleyball', icon: '🏐', color: '#be185d' },
  { value: 'Other', label: 'Other', icon: '🏆', color: '#64748b' },
];

const sportMap = new Map(SPORT_TYPES.map((s) => [s.value, s]));

const FALLBACK: SportType = { value: 'Other', label: 'Other', icon: '🏆', color: '#64748b' };

export function getSportType(value: string): SportType {
  return sportMap.get(value) || FALLBACK;
}

export function getSportIcon(value: string): string {
  return (sportMap.get(value) || FALLBACK).icon;
}

export function getSportColor(value: string): string {
  return (sportMap.get(value) || FALLBACK).color;
}

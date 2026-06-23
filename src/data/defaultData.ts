/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChurchEvent, Ministry } from '../types';

export const DEFAULT_MINISTRIES: Ministry[] = [
  {
    id: 'm1',
    name: "Women's Guild",
    color: '#1e40af', // Deep blue
    textColor: '#ffffff',
  },
  {
    id: 'm2',
    name: 'PCMF (Men Fellowship)',
    color: '#064e3b', // Deep forest green
    textColor: '#ffffff',
  },
  {
    id: 'm3',
    name: 'Youth Fellowship',
    color: '#0d9488', // Teal
    textColor: '#ffffff',
  },
  {
    id: 'm4',
    name: 'Praise & Worship',
    color: '#6d28d9', // Deep violet
    textColor: '#ffffff',
  },
  {
    id: 'm5',
    name: 'Session (Elders)',
    color: '#be123c', // Burgundy/Crimson
    textColor: '#ffffff',
  },
  {
    id: 'm6',
    name: 'Church School',
    color: '#ca8a04', // Rich gold/amber
    textColor: '#ffffff',
  },
];

// Let's create realistic church events starting around the current date May 21, 2026.
export const DEFAULT_EVENTS: ChurchEvent[] = [
  {
    id: 'e1',
    title: 'Joint Sunday Worship & Sacraments',
    description: 'A combined worship service officiating Holy Communion and baptism. All guilds and fellowships will be in attendance. Led by the Parish Minister.',
    date: '2026-05-24', // Sunday after current date
    time: '09:00',
    venue: 'Main Sanctuary',
    ministryId: 'm5',
    ministryName: 'Session (Elders)',
    expectedAttendance: 1200,
    speaker: 'Rev. Dr. George Kahuho',
    status: 'confirmed',
  },
  {
    id: 'e2',
    title: 'Annual Women\'s Guild Commissioning',
    description: 'An auspicious occasion for receiving and licensing new Guild members. All fully registered members are requested to wear their visual blue and white uniforms.',
    date: '2026-05-31',
    time: '11:00',
    venue: 'Main Sanctuary',
    ministryId: 'm1',
    ministryName: "Women's Guild",
    expectedAttendance: 450,
    speaker: 'Mrs. Janet Mwangi (National Organiser)',
    status: 'planned',
  },
  {
    id: 'e3',
    title: 'PCMF Breakfast Meeting & Health Talk',
    description: 'A monthly fellowship breakfast touching on men\'s health, prostate awareness, and investment opportunities. Breakfast is provided at KES 500.',
    date: '2026-05-23',
    time: '07:00',
    venue: 'Lower Hall (St. Andrew\'s)',
    ministryId: 'm2',
    ministryName: 'PCMF (Men Fellowship)',
    expectedAttendance: 150,
    speaker: 'Pastor Peter Macharia',
    status: 'confirmed',
  },
  {
    id: 'e4',
    title: 'Youth Kesha (Overnight Prayer)',
    description: 'An intensive, spirit-filled evening of praise, deliverance, and strategic planning for the upcoming Youth Week. Refreshments will be served.',
    date: '2026-05-29',
    time: '21:00',
    venue: 'Youth Hall',
    ministryId: 'm3',
    ministryName: 'Youth Fellowship',
    expectedAttendance: 300,
    speaker: 'Evangelist Lucy Wangari',
    status: 'confirmed',
  },
  {
    id: 'e5',
    title: 'Praise & Worship Choir Retreat',
    description: 'Singers and instrumentalists workshop for team bonding, vocal coaching, and learning new song arrangements for the 2026 Season of Praise.',
    date: '2026-06-06',
    time: '08:30',
    venue: 'Ebenezer Garden & Hall',
    ministryId: 'm4',
    ministryName: 'Praise & Worship',
    expectedAttendance: 60,
    speaker: 'Dr. Arthur Kemoli (Vocal Coach)',
    status: 'planned',
  },
  {
    id: 'e6',
    title: 'Teachers Planning Retreat & Training',
    description: 'Capacity building and curriculum coordination workshop for all Church School and Sunday School teachers preparing for the holiday camp.',
    date: '2026-05-30',
    time: '14:00',
    venue: 'Boardroom A',
    ministryId: 'm6',
    ministryName: 'Church School',
    expectedAttendance: 40,
    speaker: 'Mrs. Leah Gachanga',
    status: 'planned',
  },
];

export const APPEALING_COLORS = [
  { name: 'Navy Blue', hex: '#1e40af' },
  { name: 'Teal Green', hex: '#0f766e' },
  { name: 'Emerald', hex: '#047857' },
  { name: 'Violet', hex: '#6d28d9' },
  { name: 'Plum Rose', hex: '#be185d' },
  { name: 'Rich Red', hex: '#b91c1c' },
  { name: 'Amber Gold', hex: '#b45309' },
  { name: 'Sky Cyan', hex: '#0369a1' },
  { name: 'Fuchsia', hex: '#a21caf' },
  { name: 'Forest Green', hex: '#15803d' },
  { name: 'Terracotta', hex: '#c2410c' },
  { name: 'Charcoal Dark', hex: '#374151' },
];

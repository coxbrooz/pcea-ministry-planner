/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Ministry {
  id: string;
  name: string;
  color: string; // Tailwind hex or class-defined color
  textColor: string; // matching text accessibility color
}

export interface ChurchEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h or 12h representation)
  venue: string;
  ministryId: string; // link to ministry
  ministryName: string; // backup/display
  expectedAttendance?: number;
  speaker?: string;
  status: 'planned' | 'confirmed' | 'postponed' | 'completed';
}

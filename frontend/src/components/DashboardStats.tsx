/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Clock, Layers, MapPin, Sparkles } from 'lucide-react';
import { ChurchEvent, Ministry } from '../types';

interface DashboardStatsProps {
  events: ChurchEvent[];
  ministries: Ministry[];
}

export default function DashboardStats({ events, ministries }: DashboardStatsProps) {
  const currentDate = '2026-05-21'; // Set base date to the metadata local time system date

  // Calculations
  const totalEvents = events.length;
  
  const upcomingEvents = events.filter((e) => {
    // If status is postponed/cancelled let's exclude or count as special, but purely calendar date-wise:
    return e.date >= currentDate && e.status !== 'completed';
  }).length;

  const totalMinistries = ministries.length;

  // Most active venue calculation
  const venueCounts = events.reduce((acc, curr) => {
    acc[curr.venue] = (acc[curr.venue] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  let mainVenue = 'N/A';
  let maxCount = 0;
  Object.entries(venueCounts).forEach(([venue, count]) => {
    if (count > maxCount) {
      maxCount = count;
      mainVenue = venue;
    }
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Total Events */}
      <div id="stat-total-events" className="bento-card relative overflow-hidden bg-white/75 backdrop-blur-md p-5 transition-all duration-300 group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Calendar size={120} className="text-slate-900" />
        </div>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-105 transition-transform duration-300">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Registered Events</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800">{totalEvents}</h3>
          </div>
        </div>
        <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
          <span className="font-semibold text-emerald-500">All planned records</span> in the church archive
        </div>
      </div>

      {/* Upcoming Events */}
      <div id="stat-upcoming-events" className="bento-card relative overflow-hidden bg-white/75 backdrop-blur-md p-5 transition-all duration-300 group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Clock size={120} className="text-slate-900" />
        </div>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl group-hover:scale-105 transition-transform duration-300">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Upcoming Schedule</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800">{upcomingEvents}</h3>
          </div>
        </div>
        <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
          <span className="font-medium text-teal-600">Pending or confirmed</span> events scheduled after today
        </div>
      </div>

      {/* Ministries */}
      <div id="stat-total-ministries" className="bento-card relative overflow-hidden bg-white/75 backdrop-blur-md p-5 transition-all duration-300 group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Layers size={120} className="text-slate-900" />
        </div>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-105 transition-transform duration-300">
            <Layers size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Ministries</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800">{totalMinistries}</h3>
          </div>
        </div>
        <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
          <span className="font-medium text-indigo-600">{totalMinistries} departments</span> with custom color codes
        </div>
      </div>

      {/* Primary Venue */}
      <div id="stat-primary-venue" className="bento-card relative overflow-hidden bg-white/75 backdrop-blur-md p-5 transition-all duration-300 group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <MapPin size={120} className="text-slate-900" />
        </div>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-105 transition-transform duration-300">
            <MapPin size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Primary Venue</p>
            <h3 className="text-md font-bold font-sans truncate text-slate-800 max-w-[160px]" title={mainVenue}>
              {mainVenue}
            </h3>
          </div>
        </div>
        <div className="mt-4 text-xs text-slate-400 flex items-center gap-1">
          <span className="font-medium text-amber-600">{maxCount} events</span> planned in this venue
        </div>
      </div>
    </div>
  );
}

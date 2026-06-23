/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { ChurchEvent, Ministry } from '../types';

interface CalendarViewProps {
  events: ChurchEvent[];
  ministries: Ministry[];
  onSelectEvent: (eventId: string) => void;
  onSelectDay: (dateString: string) => void;
  selectedDateFilter: string | null;
}

export default function CalendarView({
  events,
  ministries,
  onSelectEvent,
  onSelectDay,
  selectedDateFilter,
}: CalendarViewProps) {
  // Start calendar at May 2026 based on local system date
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(4); // 4 = May (0-indexed)

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get dynamic today's date formatted as YYYY-MM-DD
  const todayString = new Date().toISOString().split('T')[0];

  // Handle month iteration with explicit types for state updates
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev: number) => prev - 1);
    } else {
      setCurrentMonth((prev: number) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev: number) => prev + 1);
    } else {
      setCurrentMonth((prev: number) => prev + 1);
    }
  };

  // Days in month logic
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Generate date entries
  const calendarCells: { dayNumber: number; isCurrentMonth: boolean; dateString: string }[] = [];

  // Previous month trailing padding days
  const prevMonthIndex = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const prevMonthDaysCount = getDaysInMonth(prevYear, prevMonthIndex);
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = prevMonthDaysCount - i;
    const formattedDate = `${prevYear}-${String(prevMonthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    calendarCells.push({
      dayNumber: day,
      isCurrentMonth: false,
      dateString: formattedDate,
    });
  }

  // Active month days
  for (let d = 1; d <= daysInMonth; d++) {
    const formattedDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calendarCells.push({
      dayNumber: d,
      isCurrentMonth: true,
      dateString: formattedDate,
    });
  }

  // Next month leading padding days to fill 6-row grid (42 cells)
  const remainingCellsCount = 42 - calendarCells.length;
  const nextMonthIndex = currentMonth === 11 ? 0 : currentMonth + 1;
  const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
  for (let i = 1; i <= remainingCellsCount; i++) {
    const formattedDate = `${nextYear}-${String(nextMonthIndex + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    calendarCells.push({
      dayNumber: i,
      isCurrentMonth: false,
      dateString: formattedDate,
    });
  }

  // Find events happening on specific date
  const getEventsForDate = (dateString: string) => {
    return events.filter((e) => e.date === dateString);
  };

  const getMinistryDotClass = (ministryId: string) =>
    `ministry-dot-${ministryId.replace(/[^a-zA-Z0-9_-]/g, '_')}`;

  const ministryDotStyles = ministries
    .map(
      (min) => `.${getMinistryDotClass(min.id)} { background-color: ${min.color}; }`
    )
    .join('\n');

  return (
    <div id="calendar-view-container" className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs transition-all">
      <style>{ministryDotStyles}</style>
      {/* Calendar Header Tools */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-50">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
            Ministry Planner Calendar
          </h3>
          <p className="text-xs text-slate-400">Click a day to filter schedule or view specific event details</p>
        </div>

        <div className="flex items-center gap-2">
          {selectedDateFilter && (
            <button
              onClick={() => onSelectDay('')}
              className="text-xs font-medium cursor-pointer bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Clear Filter ({selectedDateFilter})
            </button>
          )}

          <div className="flex items-center gap-1 border border-slate-100 rounded-lg p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-md transition-colors cursor-pointer"
              aria-label="Previous Month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-bold text-slate-700 font-sans px-3 select-none">
              {monthNames[currentMonth]} {currentYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-md transition-colors cursor-pointer"
              aria-label="Next Month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Week headings */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {daysOfWeek.map((day) => (
          <div key={day} className="text-xs font-bold text-slate-400 py-2 select-none uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 bg-slate-50/50 p-1 rounded-2xl border border-slate-100/50">
        {calendarCells.map((cell, idx) => {
          const dayEvents = getEventsForDate(cell.dateString);
          const isSelected = selectedDateFilter === cell.dateString;
          const isToday = cell.dateString === todayString;

          return (
            <div
              key={`${cell.dateString}-${idx}`}
              onClick={() => onSelectDay(cell.dateString)}
              className={`min-h-22.5 p-2 bg-white rounded-xl transition-all flex flex-col justify-between cursor-pointer border ${
                cell.isCurrentMonth ? 'border-slate-100' : 'border-slate-50 opacity-40'
              } ${isToday ? 'bg-amber-50/20 border-amber-200' : ''} ${
                isSelected ? 'ring-2 ring-blue-500' : ''
              } hover:bg-slate-50 hover:shadow-xs`}
            >
              {/* Day Header row */}
              <div className="flex justify-between items-center mb-1">
                <span
                  className={`text-xs font-bold font-mono px-2 py-0.5 rounded-md ${
                    isToday
                      ? 'bg-amber-500 text-white font-extrabold'
                      : cell.isCurrentMonth
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                {dayEvents.length > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              {/* Day events tiny visual indicator blocks */}
              <div className="space-y-1 mt-1 overflow-hidden">
                {dayEvents.slice(0, 3).map((ev) => {
                  const evMinistry = ministries.find((m) => m.id === ev.ministryId);
                  const tagColor = evMinistry?.color || '#cbd5e1';

                  return (
                    <div
                      key={ev.id}
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation(); // Stops cell click filter from firing
                        onSelectEvent(ev.id);
                      }}
                      className="text-[9px] font-sans font-medium text-slate-700 line-clamp-1 truncate px-1 py-0.5 border-l-2 border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-r-md transition-colors"
                      title={`${ev.time} - ${ev.title}`}
                    >
                      <span className="font-mono text-[8px] opacity-75 mr-0.5">{ev.time}</span> {ev.title}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div 
                  ,
                    className="text-[8px] text-slate-400 font-bold px-1 select-none"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  >
                    + {dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend Footer */}
      <div className="mt-4 flex flex-wrap gap-4 items-center justify-between text-xs text-slate-400 bg-slate-50 p-3 rounded-2xl border border-slate-100/40">
        <div className="flex items-center gap-1.5 font-medium">
          <Info size={14} className="text-slate-400 shrink-0" />
          <span>Indicator Code: Click a day cell to view events scheduled on that date.</span>
        </div>
        <div className="flex flex-wrap gap-2.5 items-center">
          {ministries.map((min) => (
            <div key={min.id} className="flex items-center gap-1">
              <span
                className={`w-2.5 h-2.5 rounded-full inline-block ${getMinistryDotClass(min.id)}`}
              ></span>
              <span className="text-[10px] text-slate-500">{min.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
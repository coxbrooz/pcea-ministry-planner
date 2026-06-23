/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Clock, MapPin, Trash2, User, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { ChurchEvent, Ministry } from '../types';

interface EventCardProps {
  key?: string;
  event: ChurchEvent;
  ministry: Ministry | undefined;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ChurchEvent['status']) => void;
}

export default function EventCard({ event, ministry, onDelete, onStatusChange }: EventCardProps) {
  const ministryColor = ministry?.color || '#334155'; // default dark slate
  
  // Custom date formatting
  const eventDateObj = new Date(event.date);
  const formattedMonth = eventDateObj.toLocaleDateString('en-US', { month: 'short' });
  const formattedDay = eventDateObj.getDate();
  const formattedDayName = eventDateObj.toLocaleDateString('en-US', { weekday: 'short' });

  // Get status details
  const getStatusBadge = (status: ChurchEvent['status']) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
            <CheckCircle2 size={12} /> Confirmed
          </span>
        );
      case 'postponed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-100">
            <AlertCircle size={12} /> Postponed
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            <CheckCircle2 size={12} /> Completed
          </span>
        );
      case 'planned':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            <Clock size={12} /> Planned
          </span>
        );
    }
  };

  // Human readable relative days
  const getRelativeDay = () => {
    const todayStr = '2026-05-21';
    const eventDateStr = event.date;

    if (eventDateStr === todayStr) {
      return <span className="text-xs bg-amber-500 font-bold text-white px-2 py-0.5 rounded-sm uppercase tracking-wide">TODAY</span>;
    }

    const todayDate = new Date(todayStr);
    const eventDate = new Date(eventDateStr);
    const diffTime = eventDate.getTime() - todayDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return <span className="text-xs bg-amber-500 text-white font-medium px-2 py-0.5 rounded-sm">TOMORROW</span>;
    } else if (diffDays > 1 && diffDays <= 7) {
      return <span className="text-xs bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-sm">In {diffDays} days</span>;
    } else if (diffDays < 0) {
      return <span className="text-xs bg-slate-100 text-slate-400 font-medium px-2 py-0.5 rounded-sm">Past Event</span>;
    }
    return null;
  };

  // Convert 24hr string (e.g. 14:30) to 12hr representation for lovely display
  const formatTime12Hr = (timeStr: string) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const hr = parseInt(hours, 10);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    const displayHr = hr % 12 === 0 ? 12 : hr % 12;
    return `${displayHr}:${minutes} ${ampm}`;
  };

  return (
    <div
      id={`event-card-${event.id}`}
      style={{
        backgroundColor: `${ministryColor}06`,
        borderColor: `${ministryColor}22`,
        borderTopWidth: '1px',
        borderBottomWidth: '1px',
        borderRightWidth: '1px',
        borderLeftWidth: '5px',
        borderLeftColor: ministryColor,
        boxShadow: `0 4px 18px -2px rgba(15, 23, 42, 0.04), 0 2px 6px -1px ${ministryColor}0a`
      }}
      className="bento-card group relative p-6 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
    >
      {/* Upper Section */}
      <div>
        <div className="flex justify-between items-start gap-3 mb-3">
          {/* Day & Month Stamp */}
          <div className="flex items-center gap-3">
            <div 
              style={{ backgroundColor: `${ministryColor}10`, color: ministryColor }}
              className="flex flex-col items-center justify-center w-12 h-14 rounded-xl font-sans"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider leading-none opacity-85">{formattedMonth}</span>
              <span className="text-xl font-extrabold leading-none mt-1">{formattedDay}</span>
            </div>
            
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 capitalize">{formattedDayName}</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                {getRelativeDay()}
              </div>
            </div>
          </div>

          {/* Ministry Stamp Badge - Styled as Bento Tag */}
          <span
            id={`ministry-badge-${event.id}`}
            style={{ 
              backgroundColor: `${ministryColor}15`, 
              color: ministryColor,
              borderColor: `${ministryColor}28`
            }}
            className="ministry-tag border truncate max-w-[130px] inline-block text-[10px] font-bold"
            title={event.ministryName}
          >
            {event.ministryName}
          </span>
        </div>

        {/* Event Title */}
        <h4 className="text-md font-bold text-slate-800 group-hover:text-slate-900 transition-colors line-clamp-2 leading-snug mb-2 font-sans tracking-tight">
          {event.title}
        </h4>

        {/* Event Description */}
        <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed font-sans">
          {event.description}
        </p>
      </div>

      {/* Meta Specs Section */}
      <div className="border-t border-dashed border-slate-100 pt-3 mt-auto space-y-2">
        <div className="flex items-center gap-2 text-slate-500 font-sans">
          <Clock size={14} className="text-slate-400 shrink-0" />
          <span className="text-xs font-semibold">{formatTime12Hr(event.time)}</span>
        </div>

        <div className="flex items-center gap-2 text-slate-500 font-sans">
          <MapPin size={14} className="text-slate-400 shrink-0" />
          <span className="text-xs font-medium truncate" title={event.venue}>{event.venue}</span>
        </div>

        {event.speaker && (
          <div className="flex items-center gap-2 text-slate-500 font-sans">
            <User size={14} className="text-slate-400 shrink-0" />
            <span className="text-xs italic truncate" title={event.speaker}>Speaker: {event.speaker}</span>
          </div>
        )}

        {event.expectedAttendance && (
          <div className="flex items-center justify-between text-[11px] text-slate-400/90 font-mono mt-1 pt-1 border-t border-slate-100">
            <span>Forecasted Attendance:</span>
            <span className="font-semibold text-slate-600">{event.expectedAttendance.toLocaleString()} members</span>
          </div>
        )}

        {/* Control Footer */}
        <div className="flex items-center justify-between pt-2 mt-2 gap-2 border-t border-slate-50">
          <div className="flex items-center gap-1">
            {getStatusBadge(event.status)}
          </div>
          
          <div className="flex items-center gap-1">
            {/* Status Rotator Dropdown or cycling button for easy experience */}
            <div className="relative group/status rounded-lg">
              <button
                title="Change status"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <RefreshCw size={13} />
              </button>
              
              {/* Floating dropdown overlay for rapid status modification */}
              <div className="absolute right-0 bottom-full mb-1 hidden group-focus-within/status:block group-hover/status:block bg-white border border-slate-100 shadow-lg rounded-xl p-1 z-30 min-w-[100px] text-left animate-fade-in">
                {(['planned', 'confirmed', 'postponed', 'completed'] as ChurchEvent['status'][]).map((st) => (
                  <button
                    key={st}
                    onClick={() => onStatusChange(event.id, st)}
                    className="w-full text-left text-[11px] font-sans font-medium px-2 py-1.5 hover:bg-slate-50 rounded-md capitalize text-slate-600 hover:text-slate-900"
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Delete button */}
            <button
              id={`delete-btn-${event.id}`}
              onClick={() => {
                if (window.confirm(`Are you sure you want to delete the event: \n"${event.title}"?`)) {
                  onDelete(event.id);
                }
              }}
              title="Delete Event"
              className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

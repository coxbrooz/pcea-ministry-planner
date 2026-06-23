/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  BookOpen,
  CalendarDays,
  ListFilter,
  RefreshCcw,
  Palette,
  Eye,
  Settings,
  AlertCircle,
  FileSpreadsheet,
  Download,
  Flame,
  Clock,
  MapPin,
  CheckCircle,
  Users
} from 'lucide-react';

import { ChurchEvent, Ministry } from './types';
import { DEFAULT_EVENTS, DEFAULT_MINISTRIES } from './data/defaultData';
import DashboardStats from './components/DashboardStats';
import EventCard from './components/EventCard';
import EventModal from './components/EventModal';
import CalendarView from './components/CalendarView';

export default function App() {
  // State from localStorage
  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  
  // Controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMinistryFilter, setSelectedMinistryFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'grid' | 'calendar' | 'table'>('grid');
  const [showMinistrySettings, setShowMinistrySettings] = useState(false);

  // Target system date for PCEA application reference
  const currentSystemDate = '2026-05-21';

  // Load from database (localStorage) or seed with default datasets
  useEffect(() => {
    const savedEvents = localStorage.getItem('pcea_church_events_v2');
    const savedMinistries = localStorage.getItem('pcea_church_ministries_v2');

    if (savedEvents) {
      try {
        setEvents(JSON.parse(savedEvents));
      } catch (e) {
        setEvents(DEFAULT_EVENTS);
      }
    } else {
      setEvents(DEFAULT_EVENTS);
      localStorage.setItem('pcea_church_events_v2', JSON.stringify(DEFAULT_EVENTS));
    }

    if (savedMinistries) {
      try {
        setMinistries(JSON.parse(savedMinistries));
      } catch (e) {
        setMinistries(DEFAULT_MINISTRIES);
      }
    } else {
      setMinistries(DEFAULT_MINISTRIES);
      localStorage.setItem('pcea_church_ministries_v2', JSON.stringify(DEFAULT_MINISTRIES));
    }
  }, []);

  // Sync helpers
  const syncEvents = (updatedEvents: ChurchEvent[]) => {
    setEvents(updatedEvents);
    localStorage.setItem('pcea_church_events_v2', JSON.stringify(updatedEvents));
  };

  const syncMinistries = (updatedMinistries: Ministry[]) => {
    setMinistries(updatedMinistries);
    localStorage.setItem('pcea_church_ministries_v2', JSON.stringify(updatedMinistries));
  };

  // 1. Add Event & Dynamic Ministry registration
  const handleCreateEvent = (
    eventData: {
      title: string;
      description: string;
      date: string;
      time: string;
      venue: string;
      expectedAttendance?: number;
      speaker?: string;
      status: ChurchEvent['status'];
    },
    ministryData: {
      isNew: boolean;
      id?: string;
      name?: string;
      color?: string;
    }
  ) => {
    let finalMinistryId = '';
    let finalMinistryName = '';

    if (ministryData.isNew && ministryData.name && ministryData.color) {
      // First-time ministry creation
      const generatedMinistryId = `m_${Date.now()}`;
      const newMin: Ministry = {
        id: generatedMinistryId,
        name: ministryData.name,
        color: ministryData.color,
        textColor: '#ffffff',
      };
      
      const updatedMinistries = [...ministries, newMin];
      syncMinistries(updatedMinistries);

      finalMinistryId = generatedMinistryId;
      finalMinistryName = ministryData.name;
    } else if (ministryData.id) {
      finalMinistryId = ministryData.id;
      const matchingMin = ministries.find((m) => m.id === ministryData.id);
      finalMinistryName = matchingMin ? matchingMin.name : 'Unknown Department';
    }

    // Now insert event
    const newEvent: ChurchEvent = {
      id: `e_${Date.now()}`,
      title: eventData.title,
      description: eventData.description,
      date: eventData.date,
      time: eventData.time,
      venue: eventData.venue,
      expectedAttendance: eventData.expectedAttendance,
      speaker: eventData.speaker,
      status: eventData.status,
      ministryId: finalMinistryId,
      ministryName: finalMinistryName,
    };

    const updatedEvents = [...events, newEvent];
    syncEvents(updatedEvents);
    setIsModalOpen(false);

    // Auto-scroll or view switch if needed
    if (currentView === 'calendar') {
      setSelectedDateFilter(eventData.date);
    }
  };

  // 2. Delete Event
  const handleDeleteEvent = (id: string) => {
    const updated = events.filter((e) => e.id !== id);
    syncEvents(updated);
  };

  // 3. Update Event Status
  const handleStatusChange = (id: string, status: ChurchEvent['status']) => {
    const updated = events.map((e) => {
      if (e.id === id) {
        return { ...e, status };
      }
      return e;
    });
    syncEvents(updated);
  };

  // 4. Update Ministry Color dynamically
  const handleUpdateMinistryColor = (ministryId: string, color: string) => {
    const updated = ministries.map((m) => {
      if (m.id === ministryId) {
        return { ...m, color };
      }
      return m;
    });
    syncMinistries(updated);
  };

  // 5. Hard Reset Database to Demonstration dataset
  const handleResetToDemo = () => {
    if (window.confirm('Are you sure you want to restore the system to original default sample church records? This will overwrite current changes.')) {
      setEvents(DEFAULT_EVENTS);
      setMinistries(DEFAULT_MINISTRIES);
      localStorage.setItem('pcea_church_events_v2', JSON.stringify(DEFAULT_EVENTS));
      localStorage.setItem('pcea_church_ministries_v2', JSON.stringify(DEFAULT_MINISTRIES));
      setSelectedMinistryFilter('ALL');
      setSelectedStatusFilter('ALL');
      setSelectedDateFilter(null);
    }
  };

  // 6. Delete a Ministry entirely
  const handleDeleteMinistry = (ministryId: string) => {
    const connectedEvents = events.filter((e) => e.ministryId === ministryId);
    if (connectedEvents.length > 0) {
      alert(`Cannot delete this fellowship/ministry department because it currently has ${connectedEvents.length} events scheduled. Please re-assign or delete those events first.`);
      return;
    }
    if (window.confirm('Are you sure you want to delete this ministry department?')) {
      const updated = ministries.filter((m) => m.id !== ministryId);
      syncMinistries(updated);
      setSelectedMinistryFilter('ALL');
    }
  };

  // Filtering Logic
  const filteredEvents = events.filter((e) => {
    // Search query match
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.ministryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.speaker && e.speaker.toLowerCase().includes(searchQuery.toLowerCase()));

    // Ministry filter match
    const matchesMinistry = selectedMinistryFilter === 'ALL' || e.ministryId === selectedMinistryFilter;

    // Status filter match
    const matchesStatus = selectedStatusFilter === 'ALL' || e.status === selectedStatusFilter;

    // Date calendar click filter match
    const matchesDate = !selectedDateFilter || e.date === selectedDateFilter;

    return matchesSearch && matchesMinistry && matchesStatus && matchesDate;
  });

  // Sorting strictly by Date AND Time!
  // "sorted using the dates and time"
  const sortedEvents = [...filteredEvents].sort((a, b) => {
    const dateTimeA = new Date(`${a.date}T${a.time}`);
    const dateTimeB = new Date(`${b.date}T${b.time}`);
    return dateTimeA.getTime() - dateTimeB.getTime();
  });

  // Split events into Upcoming Planning Records (on or after today system date 2026-05-21) and Completed records
  const upcomingEvents = sortedEvents.filter((e) => e.date >= currentSystemDate && e.status !== 'completed');
  const pastCompletedEvents = sortedEvents.filter((e) => e.date < currentSystemDate || e.status === 'completed');

  // Export schedules as a Print / File Download backup
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ events, ministries }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `PCEA_St_Andrews_Event_Schedule_${currentSystemDate}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="pcea-app-root" className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      
      {/* Dynamic Church Banner Header */}
      <header className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white relative border-b-4 border-amber-500 shadow-md">
        <div className="absolute inset-0 bg-transparent bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex items-center gap-4">
            {/* Elegant Emblem representation of PCEA St Andrews */}
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-center text-amber-500 font-extrabold text-2xl shadow-inner select-none shrink-0 border-r-4 border-b-4 border-amber-500">
              ⛪
            </div>
            
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-sm uppercase tracking-widest">Parish Calendar</span>
                <span className="text-xs text-blue-200 font-medium">Est. 1908</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1 font-sans">
                PCEA St. Andrew&#39;s Church
              </h1>
              <p className="text-sm text-blue-100/85 font-sans mt-0.5 max-w-xl">
                Parish Event Management &amp; Ministry Planning Register
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            {/* Live Clock reference */}
            <div className="bg-slate-950/40 p-3 rounded-xl border border-white/10 text-right backdrop-blur-md">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Archive Status</span>
              <span className="text-xs font-bold font-mono text-amber-400">Date: Thursday, May 21, 2026</span>
            </div>

            <div className="flex gap-2 w-full mt-1">
              <button
                onClick={() => setIsModalOpen(true)}
                id="header-schedule-btn"
                className="flex-1 md:flex-none cursor-pointer bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <Plus size={16} /> Schedule Event
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
        
        {/* Statistics highlights widget panel */}
        <DashboardStats events={events} ministries={ministries} />

        {/* Dashboard Navigation and Action Board */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 mb-8 shadow-xs flex flex-col gap-5">
          
          {/* Controls Bar 1: Filter Selection & View Toggle */}
          <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 pb-4 border-b border-slate-50">
            
            {/* View selectors */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl gap-1 shrink-0 self-start">
              <button
                onClick={() => setCurrentView('grid')}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  currentView === 'grid'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen size={14} /> Schedule Grid
              </button>

              <button
                onClick={() => setCurrentView('calendar')}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  currentView === 'calendar'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <CalendarDays size={14} /> Ministry Calendar
              </button>

              <button
                onClick={() => setCurrentView('table')}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  currentView === 'table'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileSpreadsheet size={14} /> Agenda Matrix
              </button>
            </div>

            {/* Quick backup and config controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowMinistrySettings(!showMinistrySettings)}
                className={`flex items-center gap-1 text-xs font-semibold px-3 py-2 border rounded-xl transition-all cursor-pointer ${
                  showMinistrySettings 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Palette size={14} /> Ministry Colors Panel
              </button>

              <button
                onClick={handleExportJSON}
                title="Backup event schedules and colors"
                className="flex items-center gap-1 text-xs font-semibold px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition-colors cursor-pointer"
              >
                <Download size={14} /> Backup Records
              </button>

              <button
                onClick={handleResetToDemo}
                title="Restore demo content to test color features"
                className="flex items-center gap-1 text-xs font-semibold px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl transition-colors cursor-pointer border border-slate-200/50"
              >
                <RefreshCcw size={13} /> Reset Demo Data
              </button>
            </div>
          </div>

          {/* Controls Bar 2: Keyword Search and Filter dropdowns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            
            {/* Search Input */}
            <div className="relative md:col-span-5">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </div>
              <input
                id="search-query-field"
                type="text"
                placeholder="Search events, venues, descriptions or speakers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-700 placeholder-slate-450 focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-all font-sans"
              />
            </div>

            {/* Ministry Filter dropdown select */}
            <div className="md:col-span-3 flex items-center gap-2">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider shrink-0 select-none">Ministry:</span>
              <select
                id="filter-ministry-dropdown"
                value={selectedMinistryFilter}
                onChange={(e) => setSelectedMinistryFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2.5 text-xs text-slate-700 focus:outline-hidden font-sans font-medium"
              >
                <option value="ALL">All Departments</option>
                {ministries.map((min) => (
                  <option key={min.id} value={min.id}>
                    {min.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter dropdown select */}
            <div className="md:col-span-2.5 flex items-center gap-2">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider shrink-0 select-none">Status:</span>
              <select
                id="filter-status-dropdown"
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2.5 text-xs text-slate-700 focus:outline-hidden font-sans font-medium"
              >
                <option value="ALL">All Statuses</option>
                <option value="planned">Planned</option>
                <option value="confirmed">Confirmed</option>
                <option value="postponed">Postponed</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Reset Filter Button */}
            {(searchQuery || selectedMinistryFilter !== 'ALL' || selectedStatusFilter !== 'ALL' || selectedDateFilter) && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedMinistryFilter('ALL');
                  setSelectedStatusFilter('ALL');
                  setSelectedDateFilter(null);
                }}
                className="md:col-span-1.5 cursor-pointer text-center text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 py-2.5 rounded-xl transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Expandable Ministry Custom Colors Panel */}
        {showMinistrySettings && (
          <div id="ministry-custom-color-panel" className="bg-white border-2 border-indigo-100/60 rounded-3xl p-6 mb-8 shadow-sm animate-fade-in">
            <div className="flex justify-between items-start pb-3 border-b border-light-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Palette size={16} className="text-indigo-600" /> Color Customization Dashboard
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Define appealing colors for each Ministry. Cards on the dashboard update instantly.</p>
              </div>
              <button
                onClick={() => setShowMinistrySettings(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Close Panel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {ministries.map((min) => (
                <div
                  key={min.id}
                  style={{ borderLeftColor: min.color }}
                  className="p-3 bg-slate-50 rounded-xl border-l-4 border-y border-r border-slate-100 flex flex-col justify-between gap-3 text-xs"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-slate-700 truncate" title={min.name}>{min.name}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteMinistry(min.id)}
                      className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-1 mt-1 font-mono">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">{min.color}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={min.color}
                        onChange={(e) => handleUpdateMinistryColor(min.id, e.target.value)}
                        className="w-5 h-5 rounded-md cursor-pointer border-0"
                      />
                      <span className="text-[9px] text-slate-400 select-none">Tune Picker</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View Layout Selector Content Router */}
        {currentView === 'calendar' && (
          <div className="mb-8">
            <CalendarView
              events={events}
              ministries={ministries}
              onSelectEvent={(id) => {
                // Focus event grid display by searching for its title
                const evt = events.find((e) => e.id === id);
                if (evt) {
                  setSearchQuery(evt.title);
                  setCurrentView('grid');
                }
              }}
              onSelectDay={(dateString) => {
                setSelectedDateFilter(dateString);
                if (dateString) {
                  // Switch to grid to see matching results if calendar filtered a day
                  // Keep on calendar if they just want to visual-check, but setting filters is active.
                }
              }}
              selectedDateFilter={selectedDateFilter}
            />
          </div>
        )}

        {/* Render Results matching filter stats helper */}
        {selectedDateFilter && (
          <div className="mb-4 flex items-center justify-between bg-blue-50/80 border border-blue-100 p-3 rounded-2xl animate-fade-in">
            <div className="text-xs text-blue-800 font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
              Showing events scheduled exclusively for date: <span className="underline font-bold font-mono text-slate-900">{selectedDateFilter}</span>
            </div>
            <button
              onClick={() => setSelectedDateFilter(null)}
              className="text-xs text-blue-600 hover:text-blue-900 font-bold"
            >
              Show All Dates
            </button>
          </div>
        )}

        {currentView === 'grid' && (
          <div className="space-y-12">
            
            {/* Section 1: Upcoming planning cards in Bento format */}
            <div>
              <div className="flex items-center justify-between mb-6 border-b border-slate-200/60 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-teal-500"></div>
                  <h3 className="text-md font-bold text-slate-800 uppercase tracking-widest">
                    Upcoming Event Calendar ({upcomingEvents.length})
                  </h3>
                </div>
                {upcomingEvents.length > 0 && (
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Bento Timeline Layout</span>
                )}
              </div>

              {upcomingEvents.length > 0 ? (
                <div className="space-y-6 animate-fade-in">
                  {/* Spotlight Next Chronological Event (Bento hero card) */}
                  {upcomingEvents.length > 0 && !searchQuery && selectedMinistryFilter === 'ALL' && !selectedDateFilter && (
                    (() => {
                      const featuredEvt = upcomingEvents[0];
                      const min = ministries.find((m) => m.id === featuredEvt.ministryId);
                      const minColor = min?.color || '#3b82f6';
                      
                      // Format display date
                      const eventDay = new Date(featuredEvt.date);
                      const displayDate = eventDay.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        weekday: 'short'
                      });

                      // Convert 24hr string (e.g. 14:30) to 12hr representation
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
                          id={`featured-card-${featuredEvt.id}`}
                          style={{
                            backgroundColor: `${minColor}0b`,
                            borderColor: `${minColor}25`,
                            borderLeftWidth: '6px',
                            borderLeftColor: minColor,
                            boxShadow: `0 10px 30px -5px ${minColor}12`
                          }}
                          className="bento-card relative overflow-hidden p-8 border hover:-translate-y-1 transition-all duration-300 md:grid md:grid-cols-12 gap-6 items-center"
                        >
                          <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none select-none">
                            <span className="text-9xl font-extrabold font-mono">NEXT</span>
                          </div>

                          <div className="md:col-span-8 flex flex-col justify-between h-full space-y-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span 
                                  style={{ backgroundColor: minColor }}
                                  className="text-[10px] text-white font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-xs"
                                >
                                  {featuredEvt.ministryName}
                                </span>
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-full bg-amber-500 text-white shadow-xs">
                                  ★ Live Spotlight Featured Event
                                </span>
                              </div>
                              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                                {featuredEvt.title}
                              </h2>
                              <p className="text-slate-600 text-sm mt-2 leading-relaxed max-w-2xl">
                                {featuredEvt.description}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 border-t border-slate-200/40">
                              <div>
                                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Date &amp; Time</span>
                                <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                                  <Clock size={14} className="text-slate-400" /> {displayDate} • {formatTime12Hr(featuredEvt.time)}
                                </p>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Venue / Hall</span>
                                <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                                  <MapPin size={14} className="text-slate-400" /> {featuredEvt.venue}
                                </p>
                              </div>
                              {featuredEvt.speaker && (
                                <div>
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Primary Leader</span>
                                  <p className="text-sm font-semibold text-slate-700 italic mt-0.5">
                                    {featuredEvt.speaker}
                                  </p>
                                </div>
                              )}
                              {featuredEvt.expectedAttendance && (
                                <div>
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Proj. Congregation</span>
                                  <p className="text-sm font-bold text-indigo-700 mt-0.5">
                                    {featuredEvt.expectedAttendance.toLocaleString()} members
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Spotlight status controls */}
                          <div className="md:col-span-4 flex flex-col items-start md:items-end justify-between h-full border-t md:border-t-0 md:border-l border-slate-200/40 pt-4 md:pt-0 md:pl-6 space-y-4 text-left md:text-right w-full">
                            <div className="flex flex-col items-start md:items-end w-full">
                              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Event Status</span>
                              <div className="mt-1">
                                {featuredEvt.status === 'confirmed' ? (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-3xs">
                                    ✓ Confirmed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-100 shadow-3xs">
                                    🗎 Planned
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-2 w-full justify-start md:justify-end">
                              <button
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete this featured spotlight event: \n"${featuredEvt.title}"?`)) {
                                    handleDeleteEvent(featuredEvt.id);
                                  }
                                }}
                                className="text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl transition-all cursor-pointer"
                              >
                                Delete Spotlight
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  )}

                  {/* Upcoming events grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {upcomingEvents
                      // Skip featuring duplicate spotlight element if spotlight is active
                      .slice(searchQuery || selectedMinistryFilter !== 'ALL' || selectedDateFilter ? 0 : 1)
                      .map((evt) => (
                        <EventCard
                          key={evt.id}
                          event={evt}
                          ministry={ministries.find((m) => m.id === evt.ministryId)}
                          onDelete={handleDeleteEvent}
                          onStatusChange={handleStatusChange}
                        />
                      ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-[20px] p-8 border border-slate-100 text-center flex flex-col items-center justify-center min-h-[160px]">
                  <AlertCircle size={32} className="text-slate-300 mb-2" />
                  <p className="text-sm font-bold text-slate-500">No scheduled upcoming events found</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Try clearing any custom search filters or create a new event for the calendar using the &quot;Schedule Event&quot; button.
                  </p>
                </div>
              )}
            </div>

            {/* Section 2: Historical / Completed cards */}
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-slate-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-400"></div>
                  <h3 className="text-md font-bold text-slate-600 uppercase tracking-widest">
                    Completed &amp; Historical Archives ({pastCompletedEvents.length})
                  </h3>
                </div>
              </div>

              {pastCompletedEvents.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 opacity-80 hover:opacity-100 transition-opacity">
                  {pastCompletedEvents.map((evt) => (
                    <EventCard
                      key={evt.id}
                      event={evt}
                      ministry={ministries.find((m) => m.id === evt.ministryId)}
                      onDelete={handleDeleteEvent}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-400 italic text-center py-4">No historic or completed events in current query.</div>
              )}
            </div>

          </div>
        )}

        {/* Matrix Spreadsheet layout representation */}
        {currentView === 'table' && (
          <div id="agenda-table-view" className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Parish Schedule Matrix</h3>
                <p className="text-xs text-slate-400">Pristine structural overview of planned dates, ministries, venues, and attendance projections.</p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-md">
                Sorted: Upcoming First
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-slate-50 border-b border-slate-100 uppercase text-[10px] tracking-wider font-bold text-slate-500">
                  <tr>
                    <th className="py-4 px-5">Date &amp; Time</th>
                    <th className="py-4 px-4">Ministry (Color Code)</th>
                    <th className="py-4 px-4">Event Name</th>
                    <th className="py-4 px-4">Venue</th>
                    <th className="py-4 px-4">Key Facilitator</th>
                    <th className="py-4 px-4 text-right">Proj. Crowd</th>
                    <th className="py-4 px-5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {sortedEvents.length > 0 ? (
                    sortedEvents.map((evt) => {
                      const min = ministries.find((m) => m.id === evt.ministryId);
                      const minColor = min?.color || '#cbd5e1';
                      
                      return (
                        <tr key={evt.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-4 px-5 whitespace-nowrap font-mono font-semibold">
                            <div>{evt.date}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{evt.time}</div>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span
                                style={{ backgroundColor: minColor }}
                                className="w-3 h-3 rounded-full shrink-0"
                              ></span>
                              <span className="font-bold">{evt.ministryName}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-semibold max-w-[220px]">
                            <div>{evt.title}</div>
                            <div className="text-[10px] text-slate-450 font-normal line-clamp-1 truncate mt-0.5">{evt.description}</div>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap font-medium text-slate-600">{evt.venue}</td>
                          <td className="py-4 px-4 whitespace-nowrap italic text-slate-500">{evt.speaker || 'N/A'}</td>
                          <td className="py-4 px-4 text-right whitespace-nowrap font-mono font-medium">
                            {evt.expectedAttendance ? evt.expectedAttendance.toLocaleString() : '—'}
                          </td>
                          <td className="py-4 px-5 whitespace-nowrap text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                              evt.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                              evt.status === 'postponed' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                              evt.status === 'completed' ? 'bg-slate-100 text-slate-600 border border-slate-200' :
                              'bg-blue-50 text-blue-700 border border-blue-100'
                            }`}>
                              {evt.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 font-medium">
                        No planning records found matching criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* Dynamic Scheduling Modal */}
      <EventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateEvent}
        ministries={ministries}
      />
    </div>
  );
}

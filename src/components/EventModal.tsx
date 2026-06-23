/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, User, Users, AlignLeft, Sparkles, Plus, Palette } from 'lucide-react';
import { ChurchEvent, Ministry } from '../types';
import { APPEALING_COLORS } from '../data/defaultData';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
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
  ) => void;
  ministries: Ministry[];
}

export default function EventModal({ isOpen, onClose, onSubmit, ministries }: EventModalProps) {
  // Event inputs
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2026-05-21'); // Default to system date May 21, 2026
  const [time, setTime] = useState('09:00');
  const [venue, setVenue] = useState('');
  const [expectedAttendance, setExpectedAttendance] = useState<number | ''>('');
  const [speaker, setSpeaker] = useState('');
  const [status, setStatus] = useState<ChurchEvent['status']>('planned');

  // Ministry selection
  const [selectedMinistryId, setSelectedMinistryId] = useState('');
  const [isAddingNewMinistry, setIsAddingNewMinistry] = useState(false);
  
  // New ministry details
  const [newMinistryName, setNewMinistryName] = useState('');
  const [newMinistryColor, setNewMinistryColor] = useState(APPEALING_COLORS[0].hex);
  const [customColorInput, setCustomColorInput] = useState('');

  // Validate state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset inputs when opening/closing
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setDate('2026-05-21');
      setTime('09:00');
      setVenue('');
      setExpectedAttendance('');
      setSpeaker('');
      setStatus('planned');
      
      if (ministries.length > 0) {
        setSelectedMinistryId(ministries[0].id);
        setIsAddingNewMinistry(false);
      } else {
        setIsAddingNewMinistry(true);
      }
      setNewMinistryName('');
      setNewMinistryColor(APPEALING_COLORS[0].hex);
      setCustomColorInput('');
      setErrors({});
    }
  }, [isOpen, ministries]);

  if (!isOpen) return null;

  // Real-time custom color syncer
  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomColorInput(val);
    if (/^#[0-9A-F]{6}$/i.test(val)) {
      setNewMinistryColor(val);
    }
  };

  const handlePresetColorSelect = (hex: string) => {
    setNewMinistryColor(hex);
    setCustomColorInput('');
  };

  // Form submission handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // Validate main inputs
    if (!title.trim()) newErrors.title = 'Event Name is required';
    if (!description.trim()) newErrors.description = 'Event Description is required';
    if (!date) newErrors.date = 'Date is required';
    if (!time) newErrors.time = 'Time is required';
    if (!venue.trim()) newErrors.venue = 'Venue is required';

    // Validate ministry inputs
    if (isAddingNewMinistry) {
      if (!newMinistryName.trim()) {
        newErrors.newMinistryName = 'Ministry name is required';
      } else {
        // Check if name already exists
        const exists = ministries.some(
          (m) => m.name.toLowerCase() === newMinistryName.trim().toLowerCase()
        );
        if (exists) {
          newErrors.newMinistryName = 'This ministry already exists. Please select it from the dropdown instead.';
        }
      }
      if (!newMinistryColor) {
        newErrors.newMinistryColor = 'Please choose a theme color for this new ministry';
      }
    } else {
      if (!selectedMinistryId) {
        newErrors.selectedMinistryId = 'Please select a ministry';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // scroll to error if possible
      return;
    }

    // Prepare submit package
    const eventPackage = {
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      venue: venue.trim(),
      expectedAttendance: expectedAttendance === '' ? undefined : Number(expectedAttendance),
      speaker: speaker.trim() || undefined,
      status,
    };

    const ministryPackage = {
      isNew: isAddingNewMinistry,
      id: isAddingNewMinistry ? undefined : selectedMinistryId,
      name: isAddingNewMinistry ? newMinistryName.trim() : undefined,
      color: isAddingNewMinistry ? newMinistryColor : undefined,
    };

    onSubmit(eventPackage, ministryPackage);
  };

  const selectListVenues = [
    'Main Sanctuary',
    'Youth Hall',
    'Lower Hall (St. Andrew\'s)',
    'Ebenezer Garden & Hall',
    'Boardroom A',
    'Boardroom B',
    'Church School Hall',
    'Office Boardroom',
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all overflow-y-auto">
      <div 
        id="schedule-modal" 
        className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100/50 flex flex-col max-h-[90vh] animate-slide-up"
      >
        {/* Modal Header banner */}
        <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-1.5 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white cursor-pointer"
          >
            <X size={20} />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500 rounded-lg text-white">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Schedule New Event</h2>
              <p className="text-xs text-blue-200/80 mt-0.5">PCEA St Andrew&#39;s Church Event Planner</p>
            </div>
          </div>
        </div>

        {/* Modal body scrollable */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Section 1: Ministry Assignment */}
          <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Ministry & Color Code
              </label>
              
              <button
                type="button"
                onClick={() => setIsAddingNewMinistry(!isAddingNewMinistry)}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
              >
                {isAddingNewMinistry ? (
                  <>Select Existing Ministry</>
                ) : (
                  <>
                    <Plus size={14} /> Add New Ministry
                  </>
                )}
              </button>
            </div>

            {/* Existing Dropdown selector */}
            {!isAddingNewMinistry && (
              <div>
                <select
                  id="ministry-select-dropdown"
                  value={selectedMinistryId}
                  onChange={(e) => {
                    if (e.target.value === 'NEW') {
                      setIsAddingNewMinistry(true);
                    } else {
                      setSelectedMinistryId(e.target.value);
                    }
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-all font-sans"
                >
                  {ministries.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                  <option value="NEW">+ Enter a New Ministry...</option>
                </select>
                {errors.selectedMinistryId && (
                  <p className="text-rose-500 text-xs mt-1 font-medium">{errors.selectedMinistryId}</p>
                )}
              </div>
            )}

            {/* FIRST TIME Ministry Creation Form */}
            {isAddingNewMinistry && (
              <div className="space-y-4 p-4 bg-white rounded-xl border border-slate-100 animate-fade-in">
                <div className="flex items-center gap-1.5 text-amber-700 text-xs font-semibold bg-amber-50 px-2.5 py-1 rounded-md self-start w-fit">
                  <Palette size={13} /> Setting up Ministry for the 1st Time
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Ministry Name</label>
                  <input
                    id="new-ministry-name-input"
                    type="text"
                    value={newMinistryName}
                    onChange={(e) => setNewMinistryName(e.target.value)}
                    placeholder="e.g. Choir Guild, Teens Church, Evangelism..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-sans"
                  />
                  {errors.newMinistryName && (
                    <p className="text-rose-500 text-xs mt-1 font-medium">{errors.newMinistryName}</p>
                  )}
                </div>

                {/* Color chooser */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Choose Theme Color <span className="text-[10px] text-slate-400 font-normal">(Applied to all cards of this ministry)</span>
                  </label>
                  
                  {/* Presets */}
                  <div className="grid grid-cols-6 gap-2 sm:grid-cols-12 mb-3">
                    {APPEALING_COLORS.map((color) => {
                      const isSelected = newMinistryColor.toLowerCase() === color.hex.toLowerCase();
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => handlePresetColorSelect(color.hex)}
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                          className={`w-8 h-8 rounded-full cursor-pointer hover:scale-110 transition-transform relative ${
                            isSelected ? 'ring-2 ring-offset-2 ring-slate-800' : ''
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-xs select-none">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Picker option */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200.5 rounded-lg px-2.5 py-1.5 shrink-0">
                      <input
                        type="color"
                        value={newMinistryColor}
                        onChange={(e) => setNewMinistryColor(e.target.value)}
                        className="w-6 h-6 rounded-md border-0 cursor-pointer"
                      />
                      <span className="text-xs text-slate-500 font-bold font-mono">Custom Picker</span>
                    </div>

                    <input
                      type="text"
                      placeholder="#hexcode"
                      value={customColorInput || newMinistryColor}
                      onChange={handleCustomColorChange}
                      className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 font-mono focus:outline-hidden max-w-[120px]"
                    />
                  </div>
                  {errors.newMinistryColor && (
                    <p className="text-rose-500 text-xs mt-1 font-medium">{errors.newMinistryColor}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Core Event Specifications */}
          <div className="space-y-4">
            {/* Event Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Name of the Event <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="event-name-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Annual Youth Week Launch, Elders Forum..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-4 py-3 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-sans font-medium"
                />
              </div>
              {errors.title && <p className="text-rose-500 text-xs mt-1 font-medium">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Event Description <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  id="event-description-input"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail the activities, host requirements, or instructions for the congregation..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-sans leading-relaxed"
                ></textarea>
              </div>
              {errors.description && (
                <p className="text-rose-500 text-xs mt-1 font-medium">{errors.description}</p>
              )}
            </div>

            {/* Date and Time grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Date of Event <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Calendar size={16} />
                  </div>
                  <input
                    id="event-date-input"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-sans font-medium"
                  />
                </div>
                {errors.date && <p className="text-rose-500 text-xs mt-1 font-medium">{errors.date}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Start Time <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Clock size={16} />
                  </div>
                  <input
                    id="event-time-input"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-sans font-medium"
                  />
                </div>
                {errors.time && <p className="text-rose-500 text-xs mt-1 font-medium">{errors.time}</p>}
              </div>
            </div>

            {/* Venue input with dynamic suggestions and custom typing */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Venue / Location <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <MapPin size={16} />
                </div>
                <input
                  id="event-venue-input"
                  type="text"
                  list="church-venues"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Select or type venue (e.g. Main Sanctuary, Youth Hall, Ebenezer Garden...)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-sans"
                />
                <datalist id="church-venues">
                  {selectListVenues.map((v) => (
                    <option key={v} value={v} />
                  ))}
                </datalist>
              </div>
              {errors.venue && <p className="text-rose-500 text-xs mt-1 font-medium">{errors.venue}</p>}
            </div>

            {/* Extra details dropdown/expander to make it premium (Attendance, Speaker, Status) */}
            <div className="border-t border-slate-100 pt-4 mt-4 space-y-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Additional Optional Records</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Guest Speaker / Facilitator */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Guest Speaker / Host</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User size={14} />
                    </div>
                    <input
                      id="event-speaker-input"
                      type="text"
                      value={speaker}
                      onChange={(e) => setSpeaker(e.target.value)}
                      placeholder="e.g. Rev. John Kamau"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Expected Attendance */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Target / Expected Attendance</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Users size={14} />
                    </div>
                    <input
                      id="event-attendance-input"
                      type="number"
                      min={0}
                      value={expectedAttendance}
                      onChange={(e) => setExpectedAttendance(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 500"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Planning Status</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['planned', 'confirmed', 'postponed', 'completed'] as ChurchEvent['status'][]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-2 px-1 text-[11px] font-semibold rounded-lg border capitalize select-none cursor-pointer transition-colors ${
                        status === st
                          ? 'bg-blue-600 text-white border-blue-600 font-bold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions footer */}
          <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 text-sm font-semibold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="submit-event-btn"
              type="submit"
              className="py-2.5 px-6 text-sm font-bold text-white bg-blue-900 hover:bg-slate-900 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles size={16} /> Save Event Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

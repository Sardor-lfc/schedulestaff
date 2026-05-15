import React, { useState, useEffect, useReducer, useMemo } from 'react'
import GlobalContext from './GlobalContext'
import dayjs from 'dayjs'
import { calculateHoursBetweenTimes } from '../../../utils/timeCalculations'

// API helper
const apiCall = async (url, options = {}) => {
  const response = await fetch(`${process.env.REACT_APP_SERVER_URL || ''}${url}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// safe wrapper - returns fallback on failure instead of throwing
const safeApiCall = async (url, options = {}, fallback = null) => {
  try {
    return await apiCall(url, options);
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.warn(`API call to ${url} failed:`, err);
    }
    return fallback;
  }
};

// API shift -> frontend shift
const transformShift = (shift) => ({
  ...shift,
  id: shift._id,
  label: shift.company || 'Work'
});

function savedEventsReducer(state, { type, payload }) {
  switch (type) {
    case 'set':
      return payload
    case 'push':
      return [...state, payload]
    case 'update':
      return state.map((evt) => (evt.id === payload.id ? payload : evt))
    case 'delete':
      return state.filter((evt) => evt.id !== payload.id)
    default:
      throw new Error()
  }
}

async function initEvents(signal) {
  const shifts = await safeApiCall('/shifts', { signal }, [])
  return (shifts || []).map(transformShift)
}

export default function ContextWrapper(props) {
  const [monthIndex, setMonthIndex] = useState(dayjs().month())
  const [smallCalendarMonth, setSmallCalendarMonth] = useState(null)
  const [daySelected, setDaySelected] = useState(dayjs())
  const [showEventModal, setShowEventModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [labels, setLabels] = useState([])
  const [savedEvents, dispatchCalEvent] = useReducer(savedEventsReducer, [])
  const [employeeHours, setEmployeeHours] = useState({})
  const [shiftTemplates, setShiftTemplates] = useState([])
  const [employeeAvailability, setEmployeeAvailability] = useState([])
  const [calendarView, setCalendarView] = useState('month')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load initial data from API when component mounts.
  // skip the calls entirely when no userInfo is in localStorage so we dont
  // spam 401s on the login page
  useEffect(() => {
    const controller = new AbortController()

    const hasUser = (() => {
      try {
        return !!localStorage.getItem('userInfo')
      } catch {
        return false
      }
    })()

    if (!hasUser) {
      setLoading(false)
      return
    }

    loadInitialData(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  const loadInitialData = async (signal) => {
    setLoading(true)
    setError(null)

    const [shiftsData, settings, templates, availability] = await Promise.all([
      initEvents(signal),
      safeApiCall('/dashboard/settings', { signal }),
      safeApiCall('/shift-templates', { signal }, []),
      safeApiCall('/dashboard/availability', { signal }, [])
    ])

    if (signal?.aborted) return

    dispatchCalEvent({ type: 'set', payload: shiftsData })

    if (settings?.labels) setLabels(settings.labels)
    if (settings?.calendarView) setCalendarView(settings.calendarView)
    if (templates) setShiftTemplates(templates)
    if (availability) setEmployeeAvailability(availability)

    setLoading(false)
  }

  const enhancedDispatchCalEvent = async (action) => {
    try {
      const shiftId = action.payload?.id || action.payload?._id

      if (action.type === 'push') {
        const created = await apiCall('/shifts', { method: 'POST', body: JSON.stringify(action.payload) })
        const shift = transformShift(created)
        dispatchCalEvent({ type: 'push', payload: shift })
        return shift
      }

      if (action.type === 'update') {
        const updated = await apiCall(`/shifts/${shiftId}`, { method: 'PUT', body: JSON.stringify(action.payload) })
        const shift = transformShift(updated)
        dispatchCalEvent({ type: 'update', payload: shift })
        return shift
      }

      if (action.type === 'delete') {
        await apiCall(`/shifts/${shiftId}`, { method: 'DELETE' })
        dispatchCalEvent({ type: 'delete', payload: action.payload })
        return
      }

      dispatchCalEvent(action)
    } catch (error) {
      console.error('API operation failed:', error)
      setError(error.message)
      throw error
    }
  }

  const filteredEvents = useMemo(() => {
    return savedEvents.filter((evt) =>
      labels
        .filter((lbl) => lbl.checked)
        .map((lbl) => lbl.label)
        .includes(evt.label || evt.company),
    )
  }, [savedEvents, labels])

  // Update labels via API
  const updateLabel = async (label) => {
    const updatedLabels = labels.map((lbl) => (lbl.label === label.label ? label : lbl))
    setLabels(updatedLabels)

    // Update labels in dashboard settings
    try {
      await apiCall('/dashboard/settings', {
        method: 'PUT',
        body: JSON.stringify({ labels: updatedLabels })
      })
    } catch (error) {
      console.error('Failed to update labels:', error)
    }
  }

  // Update calendar view via API
  const updateCalendarView = async (view) => {
    setCalendarView(view)

    try {
      await apiCall('/dashboard/settings', {
        method: 'PUT',
        body: JSON.stringify({ calendarView: view })
      })
    } catch (error) {
      console.error('Failed to update calendar view:', error)
    }
  }

  // rebuild labels when shifts change, keeping existing checked state
  useEffect(() => {
    const uniqueLabels = [...new Set(savedEvents.map((evt) => evt.label || evt.company || 'Work'))]

    setLabels(prev => {
      const prevMap = Object.fromEntries(prev.map(l => [l.label, l.checked]))
      const next = uniqueLabels.map(label => ({
        label,
        checked: prevMap[label] ?? true
      }))
      // skip update if nothing changed
      if (next.length === prev.length && next.every((l, i) => l.label === prev[i].label && l.checked === prev[i].checked)) {
        return prev
      }
      return next
    })
  }, [savedEvents])

  useEffect(() => {
    if (smallCalendarMonth !== null) {
      setMonthIndex(smallCalendarMonth)
    }
  }, [smallCalendarMonth])

  useEffect(() => {
    if (!showEventModal) {
      setSelectedEvent(null)
    }
  }, [showEventModal])

  useEffect(() => {
    const calculateEmployeeHours = () => {
      const hours = savedEvents.reduce((acc, event) => {
        const hoursWorked = calculateHoursBetweenTimes(event.time, event.timeEnd)
        acc[event.title] = (acc[event.title] || 0) + hoursWorked
        return acc
      }, {})
      setEmployeeHours(hours)
    }

    calculateEmployeeHours()
  }, [savedEvents])

  // Check for scheduling conflicts
  function checkConflicts(newEvent) {
    return savedEvents.filter(existingEvent => {
      // Same employee
      if (existingEvent.title !== newEvent.title) return false

      // Same date
      if (existingEvent.date !== newEvent.date) return false

      // Check for time overlap
      const existingStart = dayjs(`${existingEvent.date} ${existingEvent.time}`)
      const existingEnd = dayjs(`${existingEvent.date} ${existingEvent.timeEnd}`)
      const newStart = dayjs(`${newEvent.date} ${newEvent.time}`)
      const newEnd = dayjs(`${newEvent.date} ${newEvent.timeEnd}`)

      // Time overlap logic
      return (
        (newStart.isBefore(existingEnd) && newEnd.isAfter(existingStart)) ||
        (existingStart.isBefore(newEnd) && existingEnd.isAfter(newStart))
      )
    })
  }

  // Create recurring shifts via API
  function createRecurringShifts(baseEvent) {
    // The API handles recurring shift creation
    return enhancedDispatchCalEvent({ type: 'push', payload: baseEvent })
  }

  return (
    <GlobalContext.Provider
      value={{
        monthIndex,
        setMonthIndex,
        smallCalendarMonth,
        setSmallCalendarMonth,
        daySelected,
        setDaySelected,
        showEventModal,
        setShowEventModal,
        dispatchCalEvent: enhancedDispatchCalEvent,
        selectedEvent,
        setSelectedEvent,
        savedEvents,
        setLabels,
        labels,
        updateLabel,
        filteredEvents,
        employeeHours,
        shiftTemplates,
        setShiftTemplates,
        employeeAvailability,
        setEmployeeAvailability,
        calendarView,
        setCalendarView: updateCalendarView,
        checkConflicts,
        createRecurringShifts,
        loading,
        error,
        setError
      }}
    >
      {props.children}
    </GlobalContext.Provider>
  )
}
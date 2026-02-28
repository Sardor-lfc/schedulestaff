import React, { useState, useEffect, useReducer, useMemo, useRef } from 'react'
import GlobalContext from './GlobalContext'
import dayjs from 'dayjs'
import { calculateHoursBetweenTimes } from '../../../utils/timeCalculations'

// API helper function
const apiCall = async (url, options = {}) => {
  const response = await fetch(`${process.env.REACT_APP_SERVER_URL || ''}${url}`, {
    credentials: 'include', // Include cookies for authentication
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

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

// Load events from API instead of localStorage
async function initEvents(signal) {
  try {
    const shifts = await apiCall('/shifts', { signal })
    // Transform API data to match frontend expectations
    return shifts.map(shift => ({
      ...shift,
      id: shift._id, // Add id field for compatibility
      label: shift.company || 'Work' // Add label for filtering
    }))
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Failed to load shifts:', error)
    }
    return []
  }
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

  // Load initial data from API when component mounts
  useEffect(() => {
    const controller = new AbortController()
    loadInitialData(controller.signal)

    return () => {
      controller.abort() // Cleanup on unmount
    }
  }, [])

  const loadInitialData = async (signal) => {
    try {
      setLoading(true)
      setError(null)

      // Load shifts from API
      const shiftsData = await initEvents(signal)
      if (!signal?.aborted) {
        dispatchCalEvent({ type: 'set', payload: shiftsData })
      }

      // Load dashboard settings and labels
      try {
        const settings = await apiCall('/dashboard/settings', { signal })
        if (!signal?.aborted && settings?.labels) {
          setLabels(settings.labels)
        }
        if (!signal?.aborted && settings?.calendarView) {
          setCalendarView(settings.calendarView)
        }
      } catch (settingsError) {
        if (settingsError.name !== 'AbortError') {
          console.warn('Dashboard settings not available:', settingsError)
        }
      }

      // Load shift templates
      try {
        const templates = await apiCall('/shift-templates', { signal })
        if (!signal?.aborted) {
          setShiftTemplates(templates)
        }
      } catch (templatesError) {
        if (templatesError.name !== 'AbortError') {
          console.warn('Shift templates not available:', templatesError)
        }
      }

      // Load employee availability
      try {
        const availability = await apiCall('/dashboard/availability', { signal })
        if (!signal?.aborted) {
          setEmployeeAvailability(availability)
        }
      } catch (availabilityError) {
        if (availabilityError.name !== 'AbortError') {
          console.warn('Employee availability not available:', availabilityError)
        }
      }

    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Failed to load initial data:', err)
        setError(err.message)
        dispatchCalEvent({ type: 'set', payload: [] })
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }

  // Enhanced dispatchCalEvent that makes API calls
  const enhancedDispatchCalEvent = async (action) => {
    try {
      switch (action.type) {
        case 'push':
          // Create shift via API
          const newShift = await apiCall('/shifts', {
            method: 'POST',
            body: JSON.stringify(action.payload)
          })
          const transformedShift = {
            ...newShift,
            id: newShift._id,
            label: newShift.company || 'Work'
          }
          dispatchCalEvent({ type: 'push', payload: transformedShift })
          return transformedShift

        case 'update':
          // Update shift via API
          const updatedShift = await apiCall(`/shifts/${action.payload.id || action.payload._id}`, {
            method: 'PUT',
            body: JSON.stringify(action.payload)
          })
          const transformedUpdatedShift = {
            ...updatedShift,
            id: updatedShift._id,
            label: updatedShift.company || 'Work'
          }
          dispatchCalEvent({ type: 'update', payload: transformedUpdatedShift })
          return transformedUpdatedShift

        case 'delete':
          // Delete shift via API
          await apiCall(`/shifts/${action.payload.id || action.payload._id}`, {
            method: 'DELETE'
          })
          dispatchCalEvent({ type: 'delete', payload: action.payload })
          break

        default:
          dispatchCalEvent(action)
      }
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

  // Use ref to track previous labels and avoid infinite loop
  const labelsRef = useRef(labels)

  useEffect(() => {
    labelsRef.current = labels
  }, [labels])

  useEffect(() => {
    // Update labels when savedEvents change
    const uniqueLabels = [...new Set(savedEvents.map((evt) => evt.label || evt.company || 'Work'))]
    const newLabels = uniqueLabels.map((label) => {
      const currentLabel = labelsRef.current.find((lbl) => lbl.label === label)
      return {
        label,
        checked: currentLabel ? currentLabel.checked : true,
      }
    })

    // Only update if labels actually changed (using ref to avoid dependency issue)
    if (JSON.stringify(newLabels) !== JSON.stringify(labelsRef.current)) {
      setLabels(newLabels)
    }
  }, [savedEvents]) // Fixed: Now uses ref instead of direct labels dependency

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
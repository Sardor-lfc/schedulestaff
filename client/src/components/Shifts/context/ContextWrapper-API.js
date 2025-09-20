import React, { useState, useEffect, useReducer, useMemo } from 'react'
import GlobalContext from './GlobalContext'
import dayjs from 'dayjs'
import { calculateHoursBetweenTimes } from '../../../utils/timeCalculations'

// API helper functions
const apiCall = async (url, options = {}) => {
  const response = await fetch(`${process.env.REACT_APP_API_URL || ''}${url}`, {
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
      return state.map((evt) => (evt._id === payload._id ? payload : evt))
    case 'delete':
      return state.filter((evt) => evt._id !== payload._id)
    default:
      throw new Error()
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
  const [dashboardSettings, setDashboardSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load initial data when component mounts
  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load all user data in parallel
      const [
        shiftsData,
        templatesData,
        settingsData,
        availabilityData
      ] = await Promise.all([
        loadShifts(),
        loadShiftTemplates(),
        loadDashboardSettings(),
        loadEmployeeAvailability()
      ])

      // Set the loaded data
      dispatchCalEvent({ type: 'set', payload: shiftsData })
      setShiftTemplates(templatesData)
      setDashboardSettings(settingsData)
      setEmployeeAvailability(availabilityData)

      // Set labels from dashboard settings
      if (settingsData?.labels) {
        setLabels(settingsData.labels)
      }

      // Set calendar view from settings
      if (settingsData?.calendarView) {
        setCalendarView(settingsData.calendarView)
      }

    } catch (err) {
      console.error('Failed to load initial data:', err)
      setError(err.message)
      // Fallback to empty state
      dispatchCalEvent({ type: 'set', payload: [] })
    } finally {
      setLoading(false)
    }
  }

  // API functions for shifts
  const loadShifts = async (filters = {}) => {
    try {
      const queryParams = new URLSearchParams(filters).toString()
      const url = `/shifts${queryParams ? `?${queryParams}` : ''}`
      const shifts = await apiCall(url)

      // Transform API data to match frontend expectations
      return shifts.map(shift => ({
        ...shift,
        id: shift._id, // Add id field for compatibility
        label: shift.company || 'Work' // Add label for filtering
      }))
    } catch (error) {
      console.error('Failed to load shifts:', error)
      throw error
    }
  }

  const createShift = async (shiftData) => {
    try {
      const newShift = await apiCall('/shifts', {
        method: 'POST',
        body: JSON.stringify(shiftData)
      })

      const transformedShift = {
        ...newShift,
        id: newShift._id,
        label: newShift.company || 'Work'
      }

      dispatchCalEvent({ type: 'push', payload: transformedShift })
      return transformedShift
    } catch (error) {
      console.error('Failed to create shift:', error)
      throw error
    }
  }

  const updateShift = async (shiftId, updateData) => {
    try {
      const updatedShift = await apiCall(`/shifts/${shiftId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      })

      const transformedShift = {
        ...updatedShift,
        id: updatedShift._id,
        label: updatedShift.company || 'Work'
      }

      dispatchCalEvent({ type: 'update', payload: transformedShift })
      return transformedShift
    } catch (error) {
      console.error('Failed to update shift:', error)
      throw error
    }
  }

  const deleteShift = async (shiftId) => {
    try {
      await apiCall(`/shifts/${shiftId}`, {
        method: 'DELETE'
      })

      dispatchCalEvent({ type: 'delete', payload: { _id: shiftId } })
    } catch (error) {
      console.error('Failed to delete shift:', error)
      throw error
    }
  }

  // API functions for shift templates
  const loadShiftTemplates = async () => {
    try {
      return await apiCall('/shift-templates')
    } catch (error) {
      console.error('Failed to load shift templates:', error)
      return []
    }
  }

  const createShiftTemplate = async (templateData) => {
    try {
      const newTemplate = await apiCall('/shift-templates', {
        method: 'POST',
        body: JSON.stringify(templateData)
      })

      setShiftTemplates(prev => [...prev, newTemplate])
      return newTemplate
    } catch (error) {
      console.error('Failed to create shift template:', error)
      throw error
    }
  }

  // API functions for dashboard settings
  const loadDashboardSettings = async () => {
    try {
      return await apiCall('/dashboard/settings')
    } catch (error) {
      console.error('Failed to load dashboard settings:', error)
      return null
    }
  }

  const updateDashboardSettings = async (settingsData) => {
    try {
      const updatedSettings = await apiCall('/dashboard/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsData)
      })

      setDashboardSettings(updatedSettings)

      // Update local state based on settings
      if (updatedSettings.labels) {
        setLabels(updatedSettings.labels)
      }
      if (updatedSettings.calendarView) {
        setCalendarView(updatedSettings.calendarView)
      }

      return updatedSettings
    } catch (error) {
      console.error('Failed to update dashboard settings:', error)
      throw error
    }
  }

  // API functions for employee availability
  const loadEmployeeAvailability = async () => {
    try {
      return await apiCall('/dashboard/availability')
    } catch (error) {
      console.error('Failed to load employee availability:', error)
      return []
    }
  }

  // Enhanced dispatchCalEvent that also makes API calls
  const enhancedDispatchCalEvent = async (action) => {
    try {
      switch (action.type) {
        case 'push':
          return await createShift(action.payload)
        case 'update':
          return await updateShift(action.payload.id || action.payload._id, action.payload)
        case 'delete':
          return await deleteShift(action.payload.id || action.payload._id)
        default:
          dispatchCalEvent(action)
      }
    } catch (error) {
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

  // Update labels and sync with API
  const updateLabel = async (label) => {
    const updatedLabels = labels.map((lbl) =>
      lbl.label === label.label ? label : lbl
    )
    setLabels(updatedLabels)

    // Update dashboard settings with new labels
    if (dashboardSettings) {
      try {
        await updateDashboardSettings({
          ...dashboardSettings,
          labels: updatedLabels
        })
      } catch (error) {
        console.error('Failed to update labels:', error)
      }
    }
  }

  // Update calendar view and sync with API
  const updateCalendarView = async (view) => {
    setCalendarView(view)

    if (dashboardSettings) {
      try {
        await updateDashboardSettings({
          ...dashboardSettings,
          calendarView: view
        })
      } catch (error) {
        console.error('Failed to update calendar view:', error)
      }
    }
  }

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

  // Check for scheduling conflicts using API
  const checkConflicts = async (newEvent) => {
    try {
      // For now, check locally. Could be enhanced with API endpoint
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
    } catch (error) {
      console.error('Failed to check conflicts:', error)
      return []
    }
  }

  // Create recurring shifts using API
  const createRecurringShifts = async (baseEvent) => {
    try {
      // The API handles recurring shift creation
      return await createShift(baseEvent)
    } catch (error) {
      console.error('Failed to create recurring shifts:', error)
      throw error
    }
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

        // New API-related properties
        loading,
        error,
        setError,
        dashboardSettings,
        loadShifts,
        createShiftTemplate,
        updateDashboardSettings,
        loadEmployeeAvailability
      }}
    >
      {props.children}
    </GlobalContext.Provider>
  )
}
import React, { useState, useEffect, useReducer, useMemo } from 'react'
import GlobalContext from './GlobalContext'
import dayjs from 'dayjs'
import { calculateHoursBetweenTimes } from '../../../utils/timeCalculations'
import { addMinutes, durationMinutes } from '../CalendarComponents/dragShift'
import {
  apiCall,
  safeApiCall,
  transformShift,
  savedEventsReducer,
  initEvents
} from './contextHelpers'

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
  const [weekStartsOn, setWeekStartsOn] = useState(0)
  const [orgPositions, setOrgPositions] = useState([])
  const [locationFilter, setLocationFilter] = useState('')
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
    if (settings?.preferences?.weekStartsOn != null) setWeekStartsOn(settings.preferences.weekStartsOn)
    if (settings?.org?.positions) setOrgPositions(settings.org.positions)
    if (templates) setShiftTemplates(templates)
    if (availability) setEmployeeAvailability(availability)

    setLoading(false)
  }

  const enhancedDispatchCalEvent = async (action) => {
    try {
      const shiftId = action.payload?.id || action.payload?._id

      if (action.type === 'push') {
        const created = await apiCall('/shifts', { method: 'POST', body: JSON.stringify(action.payload) })

        const shifts = (Array.isArray(created.shifts) ? created.shifts : [created]).map(transformShift)
        dispatchCalEvent({ type: 'pushMany', payload: shifts })
        return shifts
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
    const checked = labels.filter((lbl) => lbl.checked).map((lbl) => lbl.label)
    return savedEvents.filter((evt) =>
      checked.includes(evt.label || evt.company) &&
      (!locationFilter || (evt.locationName || '') === locationFilter)
    )
  }, [savedEvents, labels, locationFilter])

  // a drag only changes when, never who. the end time follows so the shift
  // keeps its length. the server does the conflict check and can say no.
  const moveShift = async (event, target) => {
    const time = target.time || event.time
    const body = { date: target.date, time, timeEnd: addMinutes(time, durationMinutes(event)) }
    if (body.date === event.date && body.time === event.time) return

    setError(null)
    try {
      const updated = await apiCall(`/shifts/${event._id || event.id}`, { method: 'PUT', body: JSON.stringify(body) })
      const shift = transformShift(updated)
      dispatchCalEvent({ type: 'update', payload: shift })
      return shift
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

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

  const publishSchedule = async (from, to) => {
    const result = await apiCall('/shifts/publish', {
      method: 'POST',
      body: JSON.stringify({ from, to })
    })

    const shifts = await initEvents()
    dispatchCalEvent({ type: 'set', payload: shifts })

    return result
  }

  const refreshShifts = async () => {
    const shifts = await initEvents()
    dispatchCalEvent({ type: 'set', payload: shifts })
  }

  const copyWeek = async (from, to, options = {}) => {
    const result = await apiCall('/shifts/copy-week', {
      method: 'POST',
      body: JSON.stringify({
        from,
        to,
        includeOpen: options.includeOpen === true,
        preview: options.preview === true
      })
    })

    if (!result.preview && result.copied > 0) {
      const shifts = await initEvents()
      dispatchCalEvent({ type: 'set', payload: shifts })
    }

    return result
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
        moveShift,
        weekStartsOn,
        orgPositions,
        locationFilter,
        setLocationFilter,
        publishSchedule,
        copyWeek,
        refreshShifts,
        loading,
        error,
        setError
      }}
    >
      {props.children}
    </GlobalContext.Provider>
  )
}
import React, { useState, useEffect, useReducer, useMemo } from 'react'
import GlobalContext from './GlobalContext'
import dayjs from 'dayjs'
import { calculateHoursBetweenTimes } from '../../../utils/timeCalculations'

function savedEventsReducer(state, { type, payload }) {
  switch (type) {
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
function initEvents() {
  const storageEvents = localStorage.getItem('savedEvents')
  const parsedEvents = storageEvents ? JSON.parse(storageEvents) : []
  return parsedEvents
}

export default function ContextWrapper(props) {
  const [monthIndex, setMonthIndex] = useState(dayjs().month())
  const [smallCalendarMonth, setSmallCalendarMonth] = useState(null)
  const [daySelected, setDaySelected] = useState(dayjs())
  const [showEventModal, setShowEventModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [labels, setLabels] = useState([])
  const [savedEvents, dispatchCalEvent] = useReducer(
    savedEventsReducer,
    [],
    initEvents,
  )
  const [employeeHours, setEmployeeHours] = useState({})
  const [shiftTemplates, setShiftTemplates] = useState([])
  const [employeeAvailability, setEmployeeAvailability] = useState([])
  const [calendarView, setCalendarView] = useState('month')

  const filteredEvents = useMemo(() => {
    return savedEvents.filter((evt) =>
      labels
        .filter((lbl) => lbl.checked)
        .map((lbl) => lbl.label)
        .includes(evt.label),
    )
  }, [savedEvents, labels])

  useEffect(() => {
    localStorage.setItem('savedEvents', JSON.stringify(savedEvents))
  }, [savedEvents])

  useEffect(() => {
    setLabels((prevLabels) => {
      return [...new Set(savedEvents.map((evt) => evt.label))].map((label) => {
        const currentLabel = prevLabels.find((lbl) => lbl.label === label)
        return {
          label,
          checked: currentLabel ? currentLabel.checked : true,
        }
      })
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

  function updateLabel(label) {
    setLabels(labels.map((lbl) => (lbl.label === label.label ? label : lbl)))
  }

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

  // Create recurring shifts
  function createRecurringShifts(baseEvent) {
    if (!baseEvent.isRecurring || !baseEvent.recurringPattern || !baseEvent.recurringEndDate) {
      return [baseEvent]
    }

    const shifts = [baseEvent]
    const startDate = dayjs(baseEvent.date)
    const endDate = dayjs(baseEvent.recurringEndDate)
    let currentDate = startDate

    const parentRecurringId = baseEvent.id

    while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
      let nextDate

      switch (baseEvent.recurringPattern) {
        case 'daily':
          nextDate = currentDate.add(1, 'day')
          break
        case 'weekly':
          nextDate = currentDate.add(1, 'week')
          break
        case 'monthly':
          nextDate = currentDate.add(1, 'month')
          break
        default:
          return shifts
      }

      if (nextDate.isAfter(endDate)) break

      const recurringShift = {
        ...baseEvent,
        id: Date.now() + shifts.length,
        date: nextDate.format('YYYY-MM-DD'),
        day: nextDate.valueOf(),
        parentRecurringId,
        isRecurring: false // Individual instances are not recurring
      }

      shifts.push(recurringShift)
      currentDate = nextDate
    }

    return shifts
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
        dispatchCalEvent,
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
        setCalendarView,
        checkConflicts,
        createRecurringShifts,
      }}
    >
      {props.children}
    </GlobalContext.Provider>
  )
}

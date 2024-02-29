import React, { useContext, useState } from 'react'
import GlobalContext from '../context/GlobalContext'
import CloseIcon from '@mui/icons-material/Close'
import DeleteIcon from '@mui/icons-material/Delete'
import SaveIcon from '@mui/icons-material/Save'
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift'

export default function EventModal() {
  const {
    setShowEventModal,
    daySelected,
    dispatchCalEvent,
    selectedEvent,
  } = useContext(GlobalContext)

  const [title, setTitle] = useState(selectedEvent ? selectedEvent.title : '')
  const [time, setTime] = useState(selectedEvent ? selectedEvent.time : '')
  const [timeEnd, settimeEnd] = useState(
    selectedEvent ? selectedEvent.timeEnd : '',
  )
  const [email, setEmail] = useState(selectedEvent ? selectedEvent.email : '')

  function handleSubmit(e) {
    e.preventDefault()
    const calendarEvent = {
      title,
      time,
      email,
      timeEnd,

      day: daySelected.valueOf(),
      id: selectedEvent ? selectedEvent.id : Date.now(),
    }
    if (selectedEvent) {
      dispatchCalEvent({ type: 'update', payload: calendarEvent })
    } else {
      dispatchCalEvent({ type: 'push', payload: calendarEvent })
    }

    setShowEventModal(false)
  }
  return (
    <div className="h-screen w-full fixed left-0 top-0 flex justify-center items-center">
      <form className="bg-white rounded-lg shadow-2xl w-1/4">
        <header className="bg-gray-100 px-4 py-2 flex justify-between items-center">
          <span className="material-icons-outlined text-gray-400">
            <FilterTiltShiftIcon />
          </span>
          <div>
            {selectedEvent && (
              <span
                onClick={() => {
                  dispatchCalEvent({
                    type: 'delete',
                    payload: selectedEvent,
                  })
                  setShowEventModal(false)
                }}
                className="material-icons-outlined text-gray-400 cursor-pointer"
              >
                <DeleteIcon />
              </span>
            )}
            <button onClick={() => setShowEventModal(false)}>
              <span className="material-icons-outlined text-gray-400">
                <CloseIcon />
              </span>
            </button>
          </div>
        </header>
        <div className="p-3">
          <div className="grid grid-cols-1/5 items-end gap-y-7">
            <div>
              {' '}
              <p>{daySelected.format('dddd, MMMM DD')}</p>
            </div>
            <label for="title">Choose a title:</label>
            <select
              id="title"
              name="title"
              value={title}
              required
              className="custom-dropdown"
              onChange={(e) => setTitle(e.target.value)}
            >
              <option value="" disabled selected>
                Select a title
              </option>
              <option value="John - Supervisor">John - Supervisor</option>
            </select>

            {/*<input
              type="text"
              name="title"
              placeholder="e.g. John - Supervisor"
              value={title}
              required
              className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
              onChange={(e) => setTitle(e.target.value)}
            />*/}
            <div>
              <input
                type="time"
                name="time"
                placeholder="Add hours"
                value={time}
                required
                className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
                onChange={(e) => setTime(e.target.value)}
              />
              <input
                type="time"
                name="timeEnd"
                placeholder="Add End hours"
                value={timeEnd}
                required
                className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
                onChange={(e) => settimeEnd(e.target.value)}
              />
              <input
                type="email"
                name="email"
                placeholder="Add Email Address"
                value={email}
                required
                className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
        </div>
        <footer className="flex justify-end border-t p-3 mt-5">
          <button
            type="submit"
            onClick={handleSubmit}
            className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded text-white"
          >
            <SaveIcon placeholder="Save" /> Save
          </button>
        </footer>
      </form>
    </div>
  )
}

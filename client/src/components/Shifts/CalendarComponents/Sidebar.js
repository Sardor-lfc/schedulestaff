import React from 'react'

import SmallCalendar from './SmallCalendar'

export default function Sidebar() {
  return (
    <aside className="border p-5 w-64" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <SmallCalendar />
    </aside>
  )
}

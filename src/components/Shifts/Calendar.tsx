import React from 'react'
import Fullcalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
export default function Calendar() {
	return (
		<div style={{ width: "100%", padding: "20px" }}>
			<Fullcalendar

				plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
				initialView={"dayGridMonth"}
				headerToolbar={{
					start: "today prev,next",
					center: "title",
					end: "dayGridMonth,timeGridWeek,timeGridDay",
				}}
				height={"100vh"}

			/>
		</div>

	)
}

import React, { useState } from 'react';
import Fullcalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
export default function Calendar() {
	const [eventData, setEventData] = useState([
		{
			name: 'John',
			title: 'Event 1',
			start: '2023-05-30T10:00:00',
			end: '2023-05-30T12:00:00',
			time: '10:00 AM - 12:00 PM',
			role: 'Organizer',
		},
		{
			title: 'Event 2',
			start: '2023-05-31T14:00:00',
			end: '2023-05-31T16:00:00',
			time: '2:00 PM - 4:00 PM',
			role: 'Participant',
		},

	]);
	const handleEventAdd = (event: any) => {
		setEventData((prevEventData) => [...prevEventData, event]);
	};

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
				selectable={true}
				droppable={true}
				editable={true}
				events={eventData}
				select={(arg) => {
					const formContainer = document.createElement('div');
					const form = document.createElement('form');
					const titleInput = document.createElement('input');
					titleInput.type = 'text';
					titleInput.placeholder = 'Event Title';
					const timeInput = document.createElement('input');
					timeInput.type = 'text';
					timeInput.placeholder = 'Event Time';
					const roleInput = document.createElement('input');
					roleInput.type = 'text';
					roleInput.placeholder = 'Event Role';
					const submitButton = document.createElement('button');
					submitButton.type = 'submit';
					submitButton.textContent = 'Add Event';
					form.appendChild(titleInput);
					form.appendChild(timeInput);
					form.appendChild(roleInput);
					form.appendChild(submitButton);
					form.addEventListener('submit', (event) => {
						event.preventDefault();
						const title = titleInput.value;
						const time = timeInput.value;
						const role = roleInput.value;
						if (title && time && role) {
							handleEventAdd({
								title,
								start: arg.startStr,
								end: arg.endStr,
								time,
								role,
							});
							formContainer.remove();
						}
					});
					formContainer.appendChild(form);
					document.body.appendChild(formContainer);
				}}


			//					const title = window.prompt('Event Title:');
			//					if (title) {
			//						const time = window.prompt('Event Time:');
			//						const role = window.prompt('Event Role:');
			//						handleEventAdd({
			//							title,
			//							time,
			//							role,
			//							start: arg.startStr,
			//							end: arg.endStr,
			//
			//						});
			//					}


			/>
		</div>

	)
}

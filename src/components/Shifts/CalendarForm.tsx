import React, { useState } from 'react';

const CalendarForm = ({ handleEventAdd, arg }) => {
	const [title, setTitle] = useState('');
	const [time, setTime] = useState('');
	const [role, setRole] = useState('');

	const handleSubmit = (event: { preventDefault: () => void; }) => {
		event.preventDefault();

		if (title && time && role) {
			handleEventAdd({
				title,
				start: arg.startStr,
				end: arg.endStr,
				time,
				role,
			});
			setTitle('');
			setTime('');
			setRole('');
		}
	};

	return (
		<form onSubmit={handleSubmit}>
			<div>
				<label htmlFor="title">Event Title:</label>
				<input
					type="text"
					id="title"
					name="title"
					value={title}
					onChange={(event) => setTitle(event.target.value)}
					placeholder="Enter event title"
					required
				/>
			</div>
			<div>
				<label htmlFor="time">Event Time:</label>
				<input
					type="text"
					id="time"
					name="time"
					value={time}
					onChange={(event) => setTime(event.target.value)}
					placeholder="Enter event time"
					required
				/>
			</div>
			<div>
				<label htmlFor="role">Event Role:</label>
				<input
					type="text"
					id="role"
					name="role"
					value={role}
					onChange={(event) => setRole(event.target.value)}
					placeholder="Enter event role"
					required
				/>
			</div>
			<button type="submit">Add Event</button>
		</form>
	);
};

export default CalendarForm;

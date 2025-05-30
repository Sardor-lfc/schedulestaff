import React, { useState, useContext, useEffect } from "react";

import { getMonth } from "./util";
import CalendarHeader from "./CalendarComponents/CalendarHeader";
import Sidebar from "./CalendarComponents/Sidebar";
import Month from "./CalendarComponents/Month";
import GlobalContext from "./context/GlobalContext";
import EventModal from "./CalendarComponents/EventModal";

function Calendar() {
	const [currenMonth, setCurrentMonth] = useState(getMonth());
	const { monthIndex, showEventModal } = useContext(GlobalContext);

	useEffect(() => {
		setCurrentMonth(getMonth(monthIndex));
	}, [monthIndex]);

	return (
		<React.Fragment>
			{showEventModal && <EventModal onClose={() => {}} />}

			<div className="relative w-full mx-auto p-4 lg:p-6">
				{/* Main Calendar Container - Much Bigger */}
				<div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden min-h-[800px]">
					<CalendarHeader />
					<div className="flex h-full">
						<Sidebar />
						<div className="flex-1 bg-gradient-to-br from-white/50 to-blue-50/30 min-h-[700px]">
							<Month month={currenMonth} />
						</div>
					</div>
				</div>
			</div>
		</React.Fragment>
	);
}

export default Calendar;

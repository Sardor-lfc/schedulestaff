import React, { useState, useContext, useEffect } from "react";
import { getMonth } from "./util";
import AdvancedCalendarHeader from "./CalendarComponents/AdvancedCalendarHeader";
import Sidebar from "./CalendarComponents/Sidebar";
import Month from "./CalendarComponents/Month";
import WeekView from "./CalendarComponents/WeekView";
import DayView from "./CalendarComponents/DayView";
import GlobalContext from "./context/GlobalContext";
import EventModal from "./CalendarComponents/EventModal";
import dayjs from "dayjs";

interface CalendarProps {
	activeTab?: string;
	onTabChange?: (tab: string) => void;
}

function Calendar({ activeTab, onTabChange }: CalendarProps) {
	const [currentMonth, setCurrentMonth] = useState(getMonth());
	const { monthIndex, showEventModal, calendarView } = useContext(GlobalContext);

	useEffect(() => {
		setCurrentMonth(getMonth(monthIndex));
	}, [monthIndex]);

	const currentDate = dayjs().month(monthIndex);

	const renderCalendarView = () => {
		switch (calendarView) {
			case 'week':
				return (
					<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
						<WeekView currentDate={currentDate} />
					</div>
				);
			case 'day':
				return (
					<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
						<DayView selectedDate={currentDate} />
					</div>
				);
			default:
				return (
					<div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 h-full">
						{/* Sidebar - Compact */}
						<div className="lg:col-span-1">
							<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
								<Sidebar />
							</div>
						</div>

						{/* Main Calendar - More Space */}
						<div className="lg:col-span-4 lg:pl-2">
							<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
								<Month month={currentMonth} />
							</div>
						</div>
					</div>
				);
		}
	};

	return (
		<React.Fragment>
			{/* onClose is required by EventModal's interface but modal handles its own closing */}
		{showEventModal && <EventModal onClose={() => {}} />}

			<div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6">
				{/* Header - Minimalist */}
				<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
					<AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
				</div>

				{/* Calendar Content - Clean Layout */}
				<div className="min-h-[calc(100vh-200px)]">
					{renderCalendarView()}
				</div>
			</div>
		</React.Fragment>
	);
}

export default Calendar;

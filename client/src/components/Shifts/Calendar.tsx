import React, { useState, useContext, useEffect, useMemo } from "react";
import { getMonth } from "./util";
import AdvancedCalendarHeader from "./CalendarComponents/AdvancedCalendarHeader";
import Sidebar from "./CalendarComponents/Sidebar";
import Month from "./CalendarComponents/Month";
import WeekView from "./CalendarComponents/WeekView";
import DayView from "./CalendarComponents/DayView";
import GlobalContext from "./context/GlobalContext";
import EventModal from "./CalendarComponents/EventModal";
import PublishBar from "./CalendarComponents/PublishBar";
import CopyWeekPanel from "./CalendarComponents/CopyWeekPanel";
import { Skeleton } from "../ui/skeleton";
import { can } from "../../utils/permissions";
import { useUserContext } from "../../UserContext";
import dayjs from "dayjs";

interface CalendarProps {
	activeTab?: string;
	onTabChange?: (tab: string) => void;
}

// empty day cells, so the grid is drawn before the shifts arrive
function CalendarSkeleton() {
	return (
		<div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 h-full">
			<div className="lg:col-span-1">
				<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 space-y-3">
					<Skeleton className="h-5 w-32" />
					<Skeleton className="h-40 w-full rounded-lg" />
					<Skeleton className="h-4 w-24" />
					{[0, 1, 2].map((i) => (
						<Skeleton key={i} className="h-4 w-full" />
					))}
				</div>
			</div>

			<div className="lg:col-span-4 lg:pl-2">
				<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
					<div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-700">
						{Array.from({ length: 7 }).map((_, i) => (
							<div key={i} className="p-2 flex justify-center">
								<Skeleton className="h-3.5 w-8" />
							</div>
						))}
					</div>
					<div className="grid grid-cols-7 grid-rows-5">
						{Array.from({ length: 35 }).map((_, i) => (
							<div key={i} className="border border-gray-100 dark:border-gray-700 min-h-[90px] p-2 space-y-2">
								<Skeleton className="h-3 w-5" />
								{i % 4 === 0 && <Skeleton className="h-4 w-full rounded" />}
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

function Calendar({ activeTab, onTabChange }: CalendarProps) {
	const { monthIndex, showEventModal, calendarView, loading, weekStartsOn, error, setError } = useContext(GlobalContext);
	const [currentMonth, setCurrentMonth] = useState(getMonth(undefined, weekStartsOn));
	const canPublish = can(useUserContext()?.userInfo?.role, 'schedule.manage');

	useEffect(() => {
		setCurrentMonth(getMonth(monthIndex, weekStartsOn));
	}, [monthIndex, weekStartsOn]);

	const currentDate = dayjs().month(monthIndex);

	const visibleRange = useMemo(() => {
		if (calendarView === 'day') {
			const day = currentDate.format('YYYY-MM-DD');
			return { from: day, to: day, label: currentDate.format('D MMM') };
		}

		if (calendarView === 'week') {
			const start = currentDate.subtract((currentDate.day() - weekStartsOn + 7) % 7, 'day');
			const end = start.add(6, 'day');
			return {
				from: start.format('YYYY-MM-DD'),
				to: end.format('YYYY-MM-DD'),
				label: `Week of ${start.format('D MMM')}`
			};
		}

		const grid = currentMonth.flat();
		return {
			from: grid[0].format('YYYY-MM-DD'),
			to: grid[grid.length - 1].format('YYYY-MM-DD'),
			label: currentDate.format('MMMM')
		};
	}, [calendarView, currentDate, currentMonth, weekStartsOn]);

	const renderCalendarView = () => {
		// first load only, after that the shifts sit in context
		if (loading) return <CalendarSkeleton />;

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

				{error && (
					<div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
						<span>{error}</span>
						<button onClick={() => setError(null)} className="font-semibold hover:underline shrink-0">Dismiss</button>
					</div>
				)}

				{canPublish && !loading && (
					<>
						<PublishBar
							from={visibleRange.from}
							to={visibleRange.to}
							rangeLabel={visibleRange.label}
						/>
						<CopyWeekPanel />
					</>
				)}

				{/* Calendar Content - Clean Layout */}
				<div className="min-h-[calc(100vh-200px)]">
					{renderCalendarView()}
				</div>
			</div>
		</React.Fragment>
	);
}

export default Calendar;

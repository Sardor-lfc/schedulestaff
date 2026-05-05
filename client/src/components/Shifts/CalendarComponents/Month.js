import React from "react";
import Day from "./Day";

export default function Month({ month }) {
  return (
    <div className="flex-1 p-3 sm:p-6 overflow-x-auto">
      <div className="grid grid-cols-7 gap-1 sm:gap-4 h-full min-h-[500px] sm:min-h-[600px] min-w-[640px]">
        {month.map((row, i) => (
          <React.Fragment key={i}>
            {row.map((day, idx) => (
              <Day day={day} key={idx} rowIdx={i} />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

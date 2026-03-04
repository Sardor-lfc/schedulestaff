import React, { useContext } from "react";
import { Tag } from 'lucide-react';
import GlobalContext from "../context/GlobalContext";

export default function Labels() {
  const { labels, updateLabel } = useContext(GlobalContext);
  
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg">
          <Tag className="w-4 h-4 text-white" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Filter Labels</h3>
      </div>

      <div className="space-y-3">
        {labels.map(({ label: lbl, checked }, idx) => (
          <label
            key={idx}
            className="flex items-center space-x-3 p-3 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl border border-white/50 dark:border-gray-700/50 hover:bg-white/80 dark:hover:bg-gray-700/80 transition-all duration-200 cursor-pointer group"
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() =>
                updateLabel({ label: lbl, checked: !checked })
              }
              className="w-4 h-4 text-blue-600 bg-white/80 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
            />
            <div className="flex items-center space-x-2 flex-1">
              <div className={`w-3 h-3 rounded-full ${
                lbl === 'work' ? 'bg-blue-500' :
                lbl === 'personal' ? 'bg-green-500' :
                lbl === 'meeting' ? 'bg-purple-500' :
                lbl === 'vacation' ? 'bg-orange-500' :
                'bg-gray-500'
              }`}></div>
              <span className="text-gray-700 dark:text-gray-200 font-medium capitalize group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">
                {lbl}
              </span>
            </div>
          </label>
        ))}

        {labels.length === 0 && (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
              <Tag className="w-6 h-6 text-white" />
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">No labels available</p>
            <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">Create shifts to see filter labels</p>
          </div>
        )}
      </div>
    </div>
  );
}

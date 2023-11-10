import React from 'react'

function StaffDetails(props: any) {
  return (
    <div className=" ">
      <div className="flex w-4/5	justify-center ml-24 pt-4 gap-2">
        <div className="flex-auto w-64 h-full bg-white border border-sky-500 rounded shadow-md">
          <div className="flex w-full   items-center">
            <div className="text-black text-lg p-2">Employee's Details</div>
            <div className="relative ml-10 justify-end">
              <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
                <option
                  className="cursor-pointer bg-black-900  "
                  value="female"
                >
                  Female
                </option>
                <option className="bg-black-900 cursor-pointer" value="male">
                  Male
                </option>
                <option
                  className="bg-black-900 cursor-pointer"
                  value="undentified"
                >
                  Undentified
                </option>
              </select>
            </div>
          </div>

          <table className="min-w-full mt-4 divide-y divide-gray-200 border border-gray-300">
            <thead className="bg-white-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-bold text-black-500 tracking-wider"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-bold text-black-500 tracking-wider"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-bold text-black-500 tracking-wider"
                >
                  Role
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-bold text-black-500 tracking-wider"
                >
                  Hours Worked
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-2 whitespace-nowrap">{props.name}</td>
                <td className="px-6 py-2 whitespace-nowrap">{props.email}</td>
                <td className="px-6 py-2 whitespace-nowrap">{props.role}</td>
                <td className="px-6 py-2 whitespace-nowrap">{props.age}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default StaffDetails

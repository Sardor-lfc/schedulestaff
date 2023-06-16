import React from 'react'

function Attendance() {
  return (
    <div className="container mx-auto">
      <div className="">
        <h2>Attendance</h2>
      </div>
      <div>
        <div>
          <div className="relative ml-10 justify-end">
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
              <option className="cursor-pointer bg-black-900  " value="DPD">
                DPD
              </option>
              <option
                className="bg-black-900 cursor-pointer"
                value="Royal Mail"
              >
                Royal Mail
              </option>
              <option className="bg-black-900 cursor-pointer" value="Google">
                Google
              </option>
            </select>
          </div>
          <div className="relative ml-10 justify-end">
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
              <option className="cursor-pointer bg-black-900  " value="Male">
                Male
              </option>
              <option className="bg-black-900 cursor-pointer" value="Female">
                Female
              </option>
              <option className="bg-black-900 cursor-pointer" value="Female">
                Female
              </option>
            </select>
          </div>
          <div className="relative ml-10 justify-end">
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-60">
              <option
                className="cursor-pointer bg-black-900  "
                value="Software Engineer"
              >
                Software Engineer
              </option>
              <option className="bg-black-900 cursor-pointer" value="Designer">
                Designer
              </option>
              <option
                className="bg-black-900 cursor-pointer"
                value="Warehouse Operative"
              >
                Warehouse Operative
              </option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Attendance

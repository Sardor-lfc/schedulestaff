import AccountBalanceTwoToneIcon from '@mui/icons-material/AccountBalanceTwoTone'
import AccessibilityNewOutlinedIcon from '@mui/icons-material/AccessibilityNewOutlined'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined'
import StaffDetails from './StaffDetails'
import DashboardReceivingData from './DashboardReceivingData'

export default function Dashboard() {
  return (
    <div className=" ">
      <div className="ml-3">
        <div className="p-5 text-center font-bold text-2xl text-gray-800/90">
          Dashboard
        </div>

        <div className="flex justify-center items-center">
          <div className="grid grid-cols-4 gap-2">
            {/* Company Card */}
            <div className="w-80 h-24 border border-sky-500 p-2">
              <span className="text-lg text-gray-800/90 font-bold">
                Companies
              </span>
              <div className="flex items-center mt-2">
                <span className="text-2xl text-green-400/100 mr-4">20</span>
                <div className="rounded-full bg-green-400 text-white p-2">
                  <AccountBalanceTwoToneIcon className="text-xl" />
                </div>
              </div>
            </div>

            {/* Staff Card */}
            <div className="w-80 h-24 border border-sky-500 p-2">
              <span className="text-lg text-gray-800/90 font-bold">Staff</span>
              <div className="flex items-center mt-2">
                <span className="text-2xl text-red-400/100 mr-4">24</span>
                <div className="rounded-full bg-red-400 text-white p-2">
                  <AccessibilityNewOutlinedIcon className="text-xl" />
                </div>
              </div>
            </div>

            {/* Cities Card */}
            <div className="w-80 h-24 border border-sky-500 p-2">
              <span className="text-lg text-gray-800/90 font-bold">Cities</span>
              <div className="flex items-center mt-2">
                <span className="text-2xl text-blue-400/100 mr-4">14</span>
                <div className="rounded-full bg-blue-400 text-white p-2">
                  <BusinessOutlinedIcon className="text-xl" />
                </div>
              </div>
            </div>

            {/* Hours Worked Card */}
            <div className="w-80 h-24 border border-sky-500 p-2">
              <span className="text-lg text-gray-800/90 font-bold">
                Hours worked
              </span>
              <div className="flex items-center mt-2">
                <span className="text-2xl text-purple-400/100 mr-4">46</span>
                <div className="rounded-full bg-purple-400 text-white p-2">
                  <TimerOutlinedIcon className="text-xl" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DashboardReceivingData />
    </div>
  )
}

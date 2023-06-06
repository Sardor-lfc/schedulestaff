import React from 'react'
import AccountBalanceTwoToneIcon from '@mui/icons-material/AccountBalanceTwoTone';
export default function Dashboard() {
  return <div>
    <div className='p-5 subpixel-antialiased'>Dashboard</div>
    <div className="grid grid-cols-4 gap-2 justify-items-center items-center">
      <div className="w-80 h-24 border border-sky-500 p-2"><span>Companies</span><AccountBalanceTwoToneIcon /></div>
      <div className="w-80 h-24 border border-sky-500">1</div>
      <div className="w-80 h-24 border border-sky-500">1</div>
      <div className="w-80 h-24 border border-sky-500">1</div>
    </div>




  </div>
}

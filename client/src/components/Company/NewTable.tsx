//import React, { useState } from 'react'
//import DataTable from 'react-data-table-component'
//function NewTable() {
//  const columns = [
//    {
//      name: 'Naame',
//      selector: (row: { name: any }) => row.name,
//      sortable: true,
//    },
//    {
//      name: 'Email',
//      selector: (row: { email: any }) => row.email,
//      sortable: true,
//    },
//    { name: 'Age', selector: (row: { age: any }) => row.age, sortable: true },
//  ]
//
//  const [records, setRecords] = useState(data)
//  function handleFilter(event: any) {
//    const newData = data.filter((row) => {
//      return row.name.toLowerCase().includes(event.target.value.toLowerCase())
//    })
//    setRecords(newData)
//  }
//  return (
//    <div className="container mt-5">
//      <div className="text-end">
//        <input type="text" onChange={handleFilter} />
//      </div>
//      <DataTable
//        columns={columns}
//        data={records}
//        selectableRows
//        fixedHeader
//        pagination
//      ></DataTable>
//    </div>
//  )
//}
//
//export default NewTable
import React from 'react'

function NewTable() {
  return <div>NewTable</div>
}

export default NewTable

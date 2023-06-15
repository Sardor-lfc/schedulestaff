import React from 'react'

function StaffDetails() {
	return (
		<div>


			<div className="flex w-4/5	justify-center ml-24 pt-5 gap-2">

				<div className="flex-auto w-64 h-8  ">
					<table className="min-w-full divide-y divide-gray-200 border border-sky-500">
						<thead className="bg-gray-50">
							<tr>
								<th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500  tracking-wider">Name</th>
								<th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500  tracking-wider">Email</th>
								<th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500  tracking-wider">Role</th>
								<th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500  tracking-wider">Hours Worked</th>
							</tr>
						</thead>
						<tbody className="bg-white divide-y divide-gray-200">
							<tr>
								<td className="px-6 py-1 whitespace-nowrap">John Doe</td>
								<td className="px-6 py-1 whitespace-nowrap">johndoe@example.com</td>
								<td className="px-6 py-1 whitespace-nowrap">Admin</td>
								<td className="px-6 py-1 whitespace-nowrap">23</td>
							</tr>
							<tr>
								<td className="px-6  py-1 whitespace-nowrap">Jane Smith</td>
								<td className="px-6  py-1 whitespace-nowrap">janesmith@example.com</td>
								<td className="px-6  py-1 whitespace-nowrap">User</td>
								<td className="px-6 py-1 whitespace-nowrap">20</td>
							</tr>

						</tbody>
					</table>

				</div>
				<div className="flex-auto w-64 border border-sky-500">
					<div className="bg-gray-100 p-6">
						<div className="flex items-center mb-4">
							<div className="w-4 h-4 bg-blue-500 mr-2"></div>
							<span className="text-gray-700">January</span>
						</div>
						<div className="flex items-center mb-4">
							<div className="w-8 h-8 bg-blue-500 mr-2"></div>
							<span className="text-gray-700">February</span>
						</div>
						<div className="flex items-center mb-4">
							<div className="w-12 h-12 bg-blue-500 mr-2"></div>
							<span className="text-gray-700">March</span>
						</div>

					</div>

				</div>
			</div>
		</div>
	)
}

export default StaffDetails
import React from 'react'
import { UserCircleIcon } from '@heroicons/react/24/solid'
const people = [
	{
		name: 'Leslie Alexander',
		email: 'leslie.alexander@example.com',
		role: 'Co-Founder / CEO',
		imageUrl:
			'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
		lastSeen: '3h ago',
		lastSeenDateTime: '2023-01-23T13:23Z',
	},
	{
		name: 'Michael Foster',
		email: 'michael.foster@example.com',
		role: 'Co-Founder / CTO',
		imageUrl:
			'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
		lastSeen: '3h ago',
		lastSeenDateTime: '2023-01-23T13:23Z',
	},
	{
		name: 'Dries Vincent',
		email: 'dries.vincent@example.com',
		role: 'Business Relations',
		imageUrl:
			'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
		lastSeen: null,
	},
	{
		name: 'Lindsay Walton',
		email: 'lindsay.walton@example.com',
		role: 'Front-end Developer',
		imageUrl:
			'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
		lastSeen: '3h ago',
		lastSeenDateTime: '2023-01-23T13:23Z',
	},
	{
		name: 'Courtney Henry',
		email: 'courtney.henry@example.com',
		role: 'Designer',
		imageUrl:
			'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
		lastSeen: '3h ago',
		lastSeenDateTime: '2023-01-23T13:23Z',
	},
	{
		name: 'Tom Cook',
		email: 'tom.cook@example.com',
		role: 'Director of Product',
		imageUrl:
			'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
		lastSeen: null,
	},
]

function Form() {
	return (
		<div className="container mx-auto px-4">
			<form>
				<div className="space-y-10">
					<div className="border-b border-gray-900/10 pb-10">
						<div className="mt-1 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
							<div className="sm:col-span-4">
								<label
									htmlFor="company"
									className="block text-sm font-medium leading-6 text-gray-900"
								>
									Company Name
								</label>
								<div className="mt-1">
									<div className="flex rounded-md shadow-sm ring-1 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md">
										<span className="flex select-none items-center pl-3 text-gray-500 sm:text-sm"></span>
										<input
											type="text"
											name="companyName"
											id="companyName"
											autoComplete="companyName"
											className="block flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6"
											placeholder="Google Inc...."
										/>
									</div>
								</div>
							</div>
							<div className="flex flex-row gap-4 ">
								<div className="sm:col-span-2 sm:col-start-1">
									<label
										htmlFor="city"
										className="block text-sm font-medium leading-6 text-gray-900"
									>
										City
									</label>
									<div className="mt-1">
										<input
											type="text"
											name="city"
											id="city"
											autoComplete="address-level2"
											className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 w-48"
										/>
									</div>
								</div>
								<div className="sm:col-span-2 sm:col-start-1">
									<label
										htmlFor="postCode"
										className="block text-sm font-medium leading-6 text-gray-900"
									>
										Post code
									</label>
									<div className="mt-1">
										<input
											type="text"
											name="postCode"
											id="postCode"
											autoComplete="address-level2"
											className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 w-48"
										/>
									</div>
								</div>
							</div>
							<div className="col-span-full">
								<label
									htmlFor="cover-photo"
									className="block text-sm font-medium leading-6 text-gray-900"
								>
									Map
								</label>
								<div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
									<div className="text-center"></div>
								</div>
							</div>
							<div className="col-span-full">
								<label
									htmlFor="about"
									className="block text-sm font-medium leading-6 text-gray-900"
								>
									About
								</label>
								<div className="mt-1">
									<textarea
										id="about"
										name="about"

										rows={3}
										className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
										defaultValue={''}
									/>
								</div>
								<p className="mt-1 text-sm leading-6 text-gray-600">
									Write a few sentences about company.
								</p>
							</div>

							<div className="col-span-full">
								<label
									htmlFor="photo"
									className="block text-sm font-medium leading-6 text-gray-900"
								>
									Photo
								</label>
								<div className="mt-1 flex items-center gap-x-3">
									<UserCircleIcon
										className="h-12 w-12 text-gray-300"
										aria-hidden="true"
									/>

									<label
										htmlFor="file-upload"
										className="relative cursor-pointer rounded-md bg-white font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500"
									>
										<span>Upload a photo</span>
										<input
											id="file-upload"
											name="file-upload"
											type="file"
											className="sr-only"
										/>
									</label>
								</div>
							</div>
						</div>
					</div>

					<div className="border-b border-gray-900/10 pb-12 ">
						<h2 className="text-base font-semibold leading-7 text-gray-900">
							Add employees to this Company
						</h2>
						{/*<p className="mt-1 text-sm leading-6 text-gray-600">
							Add employees to this Company
						</p>*/}

						<div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6 ">
							<div className="sm:col-span-3">
								<label
									htmlFor="employees"
									className="block text-sm font-medium leading-6 text-gray-900"
								>
									Search your employees or select from right to left
								</label>
								<div className="mt-1">
									<input
										type="text"
										name="employees"
										id="employees"
										className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
									/>
								</div>
							</div>
							<div className=''>
								<ul role="list" className="divide-y divide-gray-100 w-96  ">
									{people.map((person) => (
										<li
											key={person.email}
											className="flex justify-between gap-x-6 py-4"
										>
											<div className="flex gap-x-4">
												<img
													className="h-12 w-12 flex-none rounded-full bg-gray-50"
													src={person.imageUrl}
													alt=""
												/>
												<div className="min-w-0 flex-auto">
													<p className="text-sm font-semibold leading-6 text-gray-900">
														{person.name}
													</p>
													<p className="mt-1 truncate text-xs leading-5 text-gray-500">
														{person.email}
													</p>
												</div>
											</div>
											<div className="ml-2">
												<button
													type="button"
													className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-800  font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-500 "
												>
													Add
												</button>
											</div>
										</li>
									))}
								</ul>
							</div>


						</div>
					</div>
				</div>

				<div className="mb-10 flex items-center justify-start gap-x-6">
					<button
						type="submit"
						className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
					>
						Add
					</button>
					<button
						type="button"
						className="text-sm font-semibold leading-6 text-gray-900"
					>
						Cancel
					</button>

				</div>
			</form>
		</div>
	)
}

export default Form

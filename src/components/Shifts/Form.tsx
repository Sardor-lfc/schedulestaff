import React from 'react'
import { UserCircleIcon } from '@heroicons/react/24/solid'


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
										className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 resize-none "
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

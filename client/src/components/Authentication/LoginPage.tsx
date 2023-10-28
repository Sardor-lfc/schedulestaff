import React from 'react'

function LoginPage() {
  return (
    <form className="max-w-md mx-auto mt-10">
      <h1 className="">Login</h1>
      <input
        type="text"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Username"
      />
      <input
        type="password"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Password"
      />
      <button className="w-full block bg-gray-700 border-0 text-white rounded p-4 mt-5">
        Login
      </button>
    </form>
  )
}

export default LoginPage

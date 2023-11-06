import { useState } from 'react'

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  async function register(event: any) {
    event.preventDefault()
    try {
      const response = await fetch('http://localhost:4000/register', {
        method: 'POST',
        body: JSON.stringify({ username, password, fullName }), // Make sure username and password are defined
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': 'http://localhost:4000',
        },
      })

      if (response.status === 200) {
        // HTTP status code 200-299 indicates success
        alert('Registration Successfully')
      } else {
        // Handle other HTTP status codes
        alert('Registration Failed')
      }
    } catch (error) {
      // Handle network errors
      console.error('Network error:', error)
      alert('Registration Failed')
    }
  }

  return (
    <form className="max-w-md mx-auto mt-10" onSubmit={register}>
      <h1>Register</h1>
      <input
        type="text"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Full Name"
        value={fullName}
        onChange={(ev) => setFullName(ev.target.value)}
      />
      <input
        type="text"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Username"
        value={username}
        onChange={(ev) => setUsername(ev.target.value)}
      />
      <input
        type="password"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Password"
        value={password}
        onChange={(ev) => setPassword(ev.target.value)}
      />
      <button className="w-full block bg-gray-700 border-0 text-white rounded p-4">
        Register
      </button>
    </form>
  )
}

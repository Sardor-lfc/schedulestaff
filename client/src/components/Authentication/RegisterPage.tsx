import { useState } from 'react'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  async function register(ev: { preventDefault: () => void }) {
    const response = await fetch('http://localhost:4000', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
      headers: { 'Content-Type': 'application/json' },
    })
    if (response.status === 200) {
      alert('Registration Succcessfully')
    } else {
      alert('Registration Failed')
    }
  }
  return (
    <form className="max-w-md mx-auto mt-10" onSubmit={register}>
      <h1>Register</h1>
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

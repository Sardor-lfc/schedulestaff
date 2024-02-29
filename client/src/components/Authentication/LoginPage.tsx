import { useContext, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { UserContext } from '../../UserContext'

function LoginPage() {
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [redirect, setRedirect] = useState(false)
  const { setUserInfo } = useContext(UserContext)
  async function login(event: any) {
    event.preventDefault()

    const response = await fetch('http://localhost:4000/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, fullName }), // Make sure username and password are defined
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': 'http://localhost:4000',
      },
      credentials: 'include',
    })
    if (response.ok) {
      response.json().then((userInfo) => {
        setUserInfo(userInfo)
        setRedirect(true)
      })
    } else {
      alert('Wrong credentials')
    }
  }
  if (redirect) {
    return <Navigate to={'/dashboard'} />
  }
  return (
    <form className="max-w-md mx-auto mt-10" onSubmit={login}>
      <h1 className="">Login</h1>
      <input
        type="text"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Username"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
      />
      <input
        type="text"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="User Email"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <input
        type="password"
        className="block mb-5 w-full p-2 border rounded bg-white border-1 border-gray-300"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <button className="w-full block bg-gray-700 border-0 text-white rounded p-4 mt-5">
        Login
      </button>
    </form>
  )
}

export default LoginPage

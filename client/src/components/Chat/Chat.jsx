import React, { useState, useEffect } from 'react'
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  useQuery,
  gql,
  useMutation,
} from '@apollo/client'
import { WebSocketLink } from "@apollo/client/link/ws"
import SendIcon from '@mui/icons-material/Send';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { IconButton, TextField } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import { Tooltip } from '@mui/material';

const client = new ApolloClient({
  uri: `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/graphql/`,
  cache: new InMemoryCache(),
})

const GET_MESSAGES = gql`
  query {
    messages {
      id
      user
      content
    }
  }
`

const POST_MESSAGES = gql`
  mutation PostMessage($user: String!, $content: String!) {
    postMessage(user: $user, content: $content) {
      id
    }
  }
`

const Messages = ({ user }) => {
  const { data } = useQuery(GET_MESSAGES, {
    pollInterval: 500
  })

  if (!data) {
    return null
  }

  return (
    <div className="flex flex-col space-y-4 p-4 h-[calc(100vh-180px)] overflow-y-auto">
      {data.messages.map(({ id, user: messageUser, content }) => (
        <div
          key={id}
          className={`flex ${user === messageUser ? 'justify-end' : 'justify-start'}`}
        >
          {user !== messageUser && (
            <div className="flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold mr-3">
                {messageUser.slice(0, 2).toUpperCase()}
              </div>
            </div>
          )}
          <div
            className={`px-4 py-2 rounded-2xl max-w-[70%] ${
              user === messageUser 
                ? 'bg-blue-500 text-white rounded-br-none'
                : 'bg-gray-100 text-gray-800 rounded-bl-none'
            }`}
          >
            {content}
          </div>
        </div>
      ))}
    </div>
  )
}

const Chat = () => {
  const [state, setState] = useState({
    user: 'Sardor',
    content: '',
  });
  const [postMessage] = useMutation(POST_MESSAGES);
  const [files, setFiles] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState({});

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
        const data = await response.json();
        setEmployees(data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };

    fetchEmployees();
  }, []);

  const handleCheckboxChange = (id) => {
    setSelectedEmployees(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleFileChange = (event, index) => {
    const newFiles = [...files];
    newFiles[index] = event.target.files[0];
    setFiles(newFiles);
  };

  const addFileInput = () => {
    setFiles([...files, null]);
  };

  const onSend = () => {
    if (state.content.length > 0) {
      const recipientIds = Object.keys(selectedEmployees).filter(id => selectedEmployees[id]);
      postMessage({ variables: { ...state, recipientIds } });
      setState({ ...state, content: '' });
      setFiles([]);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      onSend();
    }
  };

  const handleNameChange = (event) => {
    setState({ ...state, user: event.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-gray-50 p-4">
      <div className="w-full max-w-4xl">
        <div className="bg-white shadow-xl rounded-2xl flex flex-col overflow-hidden h-[600px]">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 flex justify-between items-center">
            <h1 className="text-xl font-semibold">Chat Room</h1>
            <div className="flex items-center">
              <strong className="text-sm">Writing as: {state.user}</strong>
              <TextField
               
                variant="outlined"
                size="small"
                value={state.user}
                onChange={handleNameChange}
                className="bg-white mr-2"
              />
               
            </div>
          </div>
          <div className="p-4 overflow-y-auto" style={{ maxHeight: '100px' }}>
            {employees.map(employee => (
              <div key={employee._id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={!!selectedEmployees[employee._id]}
                  onChange={() => handleCheckboxChange(employee._id)}
                  className="mr-2"
                />
                {employee.name}
              </div>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto">
            <Messages user={state.user} />
          </div>
          <div className="border-t p-3 bg-white">
            <div className="flex items-center space-x-4">
              <input
                type="text"
                className="flex-1 bg-transparent border-none focus:outline-none"
                value={state.content}
                onChange={(e) => setState({ ...state, content: e.target.value })}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
              />
              <IconButton onClick={onSend} disabled={state.content.length === 0}>
                <SendIcon />
              </IconButton>
            </div>
            <div className="flex items-center">
              {files.map((file, index) => (
                <input
                  key={index}
                  type="file"
                  onChange={(e) => handleFileChange(e, index)}
                  className="mb-2"
                />
              ))}
              <button onClick={addFileInput} className=" mt-3 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Add File
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const App = () => (
  <ApolloProvider client={client}>
    <Chat />
  </ApolloProvider>
)

export default App

import React from 'react'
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
import { IconButton } from '@mui/material';

const client = new ApolloClient({
  uri: 'http://localhost:4000/graphql/',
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
  mutation ($user:String!, $content:String!) {
    postMessage(user: $user, content: $content)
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
  const [state, setState] = React.useState({
    user: 'Sardor',
    content: '',
  })
  const [postMessage] = useMutation(POST_MESSAGES)

  const onSend = () => {
    if (state.content.length > 0) {
      postMessage({ variables: state });
      setState({ ...state, content: '' }); 
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && state.content.length > 0) {
      onSend();
    }
  };

  return (
    <div className="h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto h-full flex flex-col">
        <div className="bg-white shadow-lg rounded-lg m-4 flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-blue-500 text-white px-6 py-4 rounded-t-lg">
            <h1 className="text-xl font-semibold">Chat Room</h1>
          </div>

          {/* Messages */}
          <Messages user={state.user} />

          {/* Input Section */}
          <div className="border-t p-4 bg-white rounded-b-lg">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="flex items-center space-x-2 bg-gray-100 rounded-full px-4 py-2">
                  <AccountCircleIcon className="text-gray-500" />
                  <input
                    type="text"
                    id="user"
                    className="bg-transparent border-none focus:outline-none w-24"
                    value={state.user}
                    onChange={(e) => setState({ ...state, user: e.target.value })}
                    placeholder="Username"
                  />
                </div>
              </div>
              
              <div className="flex-1 flex items-center bg-gray-100 rounded-full px-4 py-2">
                <input
                  type="text"
                  id="content"
                  className="flex-1 bg-transparent border-none focus:outline-none"
                  value={state.content}
                  onChange={(e) => setState({ ...state, content: e.target.value })}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                />
                <IconButton 
                  onClick={onSend}
                  className="text-blue-500 hover:text-blue-600"
                  disabled={state.content.length === 0}
                >
                  <SendIcon />
                </IconButton>
              </div>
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

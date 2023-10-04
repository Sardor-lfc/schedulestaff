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
//const link = new WebSocketLink({
//  uri: `ws://localhost:4000/graphql/`, options: {
//    reconnect: true
//  },
//})
const client = new ApolloClient({
  //link,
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
    <>
      {data.messages.map(({ id, user: messageUser, content }) => (
        <div
          style={{
            display: 'flex',
            justifyContent: user === messageUser ? 'flex-end' : 'flex-start',
            paddingBottom: '1em',
          }}
        >
          {user !== messageUser && (
            <div
              style={{
                height: '50px',
                width: '50px',
                marginRight: '0.5em',
                border: '2px solid #e5e6ea',
                borderRadius: 20,
                textAlign: 'center',
                fontSize: '15pt',
                paddingTop: 10,
              }}
            >
              {messageUser.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div
            style={{
              background: user === messageUser ? '#58bf56' : '#e5e6ea',
              color: user === messageUser ? 'white' : 'black',
              padding: '1em',
              borderRadius: '1em',
              maxWidth: '60%',
            }}
          >
            {content}
          </div>
        </div>
      ))}
    </>
  )
}

const Chat = () => {
  const [state, setState] = React.useState({
    user: 'Sardor',
    content: 'Hello',
  })
  const [postMessage]=useMutation(POST_MESSAGES)
const onSend = () => {
  if (state.content.length > 0) {
    postMessage({ variables: state });
    setState({ ...state, content: '' }); 
  }
};

  //setState({ ...state, content: '' })
  return (
    <div className="container">
      <Messages user={state.user} />
      <div class="flex justify-center items-center ">
        <div class="w-1/10 p-2">
          <div class="mb-4">
            <label
              for="user"
              class="block text-gray-600 text-sm font-medium mb-2"
            >
              User
            </label>
            <input
              type="text"
              id="user"
              class="block w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
              value={state.user}
              onChange={(e) => setState({ ...state, user: e.target.value })}
              onKeyUp={(e) => {
                if (e.keyCode === 13) {
                  //onSend()
                }
              }}
            />
          </div>
        </div>
        <div class="w-8/12">
          <div class="mb-4">
            <label
              for="content"
              class="block text-gray-600 text-sm font-medium mb-2"
            >
              Content
            </label>
            <input
              type="text"
              id="content"
              class="block w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
              value={state.content}
              onChange={(e) => setState({ ...state, content: e.target.value })}
            />
          </div>
        </div>
        <div class="p-2">
       <button className='mt-3 px-2 py-3 bg-blue-500 text-white p-4 rounded-lg' onClick={onSend} style={{width:100}}>Send</button>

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

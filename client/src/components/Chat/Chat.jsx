import React, { useState, useEffect, useRef } from 'react'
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
import { IconButton, TextField, Avatar, Badge, Tooltip } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CloseIcon from '@mui/icons-material/Close';
import { motion, AnimatePresence } from 'framer-motion';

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

const getInitials = (name) => {
  return name ? name.slice(0, 2).toUpperCase() : '??';
}

const getAvatarColor = (name) => {
  // Generate a consistent color based on the name
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 50%)`;
}

const MessageBubble = ({ message, isUser }) => {
  const { user, content } = message;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      {!isUser && (
        <div className="flex-shrink-0 mr-3">
          <Avatar 
            sx={{ bgcolor: getAvatarColor(user), width: 40, height: 40 }}
            className="ring-2 ring-white/10"
          >
            {getInitials(user)}
          </Avatar>
        </div>
      )}
      <div className="flex flex-col">
        {!isUser && (
          <span className="text-xs mb-1 ml-1" style={{ color: 'var(--text-color)', opacity: 0.7 }}>{user}</span>
        )}
        <div
          className={`px-4 py-3 rounded-2xl max-w-[280px] sm:max-w-md ${
            isUser 
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none'
              : 'backdrop-blur-sm rounded-bl-none'
          }`}
          style={
            isUser 
              ? {} 
              : { 
                  backgroundColor: 'var(--bg-color)', 
                  color: 'var(--text-color)',
                  borderColor: 'var(--border-color)',
                  borderWidth: '1px'
                }
          }
        >
          <p className="text-sm sm:text-base">{content}</p>
        </div>
        {isUser && (
          <span className="text-xs text-right mt-1 mr-1" style={{ color: 'var(--text-color)', opacity: 0.7 }}>You</span>
        )}
      </div>
    </motion.div>
  );
};

const Messages = ({ user }) => {
  const { data } = useQuery(GET_MESSAGES, {
    pollInterval: 500
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [data]);

  if (!data) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full h-12 w-12" style={{ backgroundColor: 'var(--border-color)', opacity: 0.4 }}></div>
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 rounded w-3/4" style={{ backgroundColor: 'var(--border-color)', opacity: 0.4 }}></div>
            <div className="space-y-2">
              <div className="h-4 rounded" style={{ backgroundColor: 'var(--border-color)', opacity: 0.4 }}></div>
              <div className="h-4 rounded w-5/6" style={{ backgroundColor: 'var(--border-color)', opacity: 0.4 }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 h-full overflow-y-auto custom-scrollbar">
      {data.messages.map((message) => (
        <MessageBubble 
          key={message.id} 
          message={message} 
          isUser={user === message.user} 
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  )
}

const EmployeeSelector = ({ employees, selectedEmployees, handleCheckboxChange, isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="absolute left-0 right-0 top-16 mx-4 z-10"
        >
          <div className="backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden" style={{ 
            backgroundColor: 'var(--bg-color)',
            borderColor: 'var(--border-color)',
            borderWidth: '1px'
          }}>
            <div className="flex items-center justify-between px-4 py-3" style={{ 
              borderBottomWidth: '1px',
              borderColor: 'var(--border-color)'
            }}>
              <h3 className="flex items-center" style={{ color: 'var(--text-color)' }}>
                <PeopleAltIcon className="mr-2 text-blue-400" />
                Select Recipients
              </h3>
              <IconButton size="small" onClick={onClose} style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>
            <div className="p-4 max-h-60 overflow-y-auto custom-scrollbar">
              {employees.length === 0 ? (
                <div className="text-center py-4" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                  No employees found
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {employees.map(employee => (
                    <motion.div 
                      key={employee._id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ 
                        borderColor: selectedEmployees[employee._id] ? 'rgb(59, 130, 246, 0.5)' : 'var(--border-color)',
                        backgroundColor: selectedEmployees[employee._id] ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-color)',
                        borderWidth: '1px'
                      }}
                      className="flex items-center p-2 rounded-lg cursor-pointer transition-colors"
                      onClick={() => handleCheckboxChange(employee._id)}
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium mr-3">
                        {employee.name.charAt(0)}
                      </div>
                      <span className="text-sm flex-grow" style={{ color: 'var(--text-color)' }}>{employee.name}</span>
                      <div className="w-5 h-5 rounded flex items-center justify-center" style={{ 
                        borderColor: 'var(--border-color)',
                        borderWidth: '1px'
                      }}>
                        {selectedEmployees[employee._id] && (
                          <div className="w-3 h-3 rounded-sm bg-blue-500" />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const FileAttachments = ({ files, handleFileChange, addFileInput, removeFile }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ 
        opacity: files.length > 0 ? 1 : 0,
        height: files.length > 0 ? 'auto' : 0
      }}
      className="overflow-hidden"
    >
      {files.length > 0 && (
        <div className="px-4 py-2" style={{ 
          borderTopWidth: '1px',
          borderColor: 'var(--border-color)'
        }}>
          <div className="flex flex-wrap gap-2">
            {files.map((file, index) => (
              <div 
                key={index}
                className="flex items-center rounded-lg px-3 py-1.5 text-sm"
                style={{ 
                  backgroundColor: 'var(--bg-color)', 
                  borderColor: 'var(--border-color)',
                  borderWidth: '1px',
                  color: 'var(--text-color)'
                }}
              >
                <AttachFileIcon fontSize="small" className="mr-1 text-blue-400" />
                <span className="truncate max-w-[120px]">
                  {file ? file.name : 'No file selected'}
                </span>
                <label className="cursor-pointer ml-2 text-blue-400 hover:text-blue-300">
                  Change
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, index)}
                    className="hidden"
                  />
                </label>
                <button 
                  onClick={() => removeFile(index)}
                  className="ml-2 hover:text-red-400"
                  style={{ color: 'var(--text-color)', opacity: 0.7 }}
                >
                  <CloseIcon fontSize="small" />
                </button>
              </div>
            ))}
            <button 
              onClick={addFileInput}
              className="flex items-center hover:bg-blue-600/30 rounded-lg px-3 py-1.5 text-sm text-blue-400"
              style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
            >
              <AttachFileIcon fontSize="small" className="mr-1" />
              Add file
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

const Chat = () => {
  const [state, setState] = useState({
    user: 'Sardor',
    content: '',
  });
  const [postMessage] = useMutation(POST_MESSAGES);
  const [files, setFiles] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState({});
  const [isEmployeeSelectorOpen, setIsEmployeeSelectorOpen] = useState(false);
  
  const inputRef = useRef(null);
  const selectedCount = Object.values(selectedEmployees).filter(Boolean).length;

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

  const removeFile = (index) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
  };

  const onSend = () => {
    if (state.content.length > 0) {
      const recipientIds = Object.keys(selectedEmployees).filter(id => selectedEmployees[id]);
      postMessage({ variables: { ...state, recipientIds } });
      setState({ ...state, content: '' });
      setFiles([]);
      
      // Focus back on the input
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  const handleNameChange = (event) => {
    setState({ ...state, user: event.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--bg-color)' }}>
      {/* Decorative Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 opacity-30 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-blue-700 rounded-full filter blur-3xl"></div>
        <div className="absolute top-1/3 -right-20 w-60 h-60 bg-indigo-600 rounded-full filter blur-3xl"></div>
        <div className="absolute -bottom-40 left-1/3 w-80 h-80 bg-purple-600 rounded-full filter blur-3xl"></div>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl z-10 relative"
      >
        <div className="backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden h-[80vh] flex flex-col" style={{ 
          backgroundColor: 'var(--bg-color)', 
          borderColor: 'var(--border-color)',
          borderWidth: '1px'
        }}>
          {/* Header */}
          <div className="relative bg-gradient-to-r from-blue-800/90 to-indigo-900/90 text-white px-6 py-4 flex justify-between items-center" style={{
            borderBottomWidth: '1px',
            borderColor: 'var(--border-color)'
          }}>
            <div className="flex items-center">
              <div className="relative mr-4">
                <div className="absolute inset-0 bg-blue-400 rounded-xl blur-md opacity-60"></div>
                <div className="relative bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-2">
                  <PeopleAltIcon className="text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold">Team Chat</h1>
                <div className="flex items-center text-blue-200 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-400 mr-2"></div>
                  Online
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Tooltip title="Select recipients">
                <Badge 
                  badgeContent={selectedCount} 
                  color="primary"
                  className="cursor-pointer"
                  onClick={() => setIsEmployeeSelectorOpen(!isEmployeeSelectorOpen)}
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"
                  >
                    <PeopleAltIcon className="text-white" />
                  </motion.div>
                </Badge>
              </Tooltip>
              
              <div className="bg-white/10 rounded-full py-1 px-3 flex items-center ml-2">
                <PersonIcon className="text-blue-300 mr-2" fontSize="small" />
                <input
                  type="text"
                  value={state.user}
                  onChange={handleNameChange}
                  className="bg-transparent border-none text-white text-sm focus:outline-none w-24"
                  placeholder="Your name"
                />
              </div>
            </div>
            
            <EmployeeSelector 
              employees={employees}
              selectedEmployees={selectedEmployees}
              handleCheckboxChange={handleCheckboxChange}
              isOpen={isEmployeeSelectorOpen}
              onClose={() => setIsEmployeeSelectorOpen(false)}
            />
          </div>
          
          {/* Messages */}
          <div className="flex-1 overflow-hidden" style={{ 
            backgroundImage: 'linear-gradient(to bottom, rgba(17, 24, 39, 0.5), rgba(0, 0, 0, 0.5))',
            backgroundColor: 'var(--bg-color)'
          }}>
            <Messages user={state.user} />
          </div>
          
          {/* File attachments */}
          <FileAttachments 
            files={files}
            handleFileChange={handleFileChange}
            addFileInput={addFileInput}
            removeFile={removeFile}
          />
          
          {/* Message Input */}
          <div className="backdrop-blur-md p-4" style={{ 
            backgroundColor: 'var(--bg-color)',
            borderTopWidth: '1px',
            borderColor: 'var(--border-color)'
          }}>
            <div className="flex items-center gap-4">
              <div className="flex-grow rounded-xl transition-all" style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'var(--border-color)',
                borderWidth: '1px'
              }}>
                <textarea
                  ref={inputRef}
                  rows={1}
                  className="w-full bg-transparent placeholder-gray-400 border-none focus:outline-none resize-none py-3 px-4"
                  style={{ color: 'var(--text-color)' }}
                  placeholder="Type your message..."
                  value={state.content}
                  onChange={(e) => setState({ ...state, content: e.target.value })}
                  onKeyPress={handleKeyPress}
                />
              </div>
              
              <div className="flex gap-2">
                <Tooltip title="Attach file">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={addFileInput}
                    className="text-blue-400 p-3 rounded-xl transition-colors"
                    style={{ backgroundColor: 'var(--bg-color)' }}
                  >
                    <AttachFileIcon />
                  </motion.button>
                </Tooltip>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={state.content.length === 0}
                  onClick={onSend}
                  className={`p-3 rounded-xl transition-all ${
                    state.content.length === 0 
                      ? 'cursor-not-allowed' 
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/30'
                  }`}
                  style={{ 
                    backgroundColor: state.content.length === 0 ? 'var(--bg-color)' : undefined,
                    color: state.content.length === 0 ? 'var(--text-color)' : undefined,
                    opacity: state.content.length === 0 ? 0.5 : 1
                  }}
                >
                  <SendIcon />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// Add custom scrollbar styles to index.css or a global style file
// .custom-scrollbar::-webkit-scrollbar { width: 6px; }
// .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
// .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(255, 255, 255, 0.1); border-radius: 3px; }
// .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: rgba(255, 255, 255, 0.2); }

const App = () => (
  <ApolloProvider client={client}>
    <Chat />
  </ApolloProvider>
)

export default App

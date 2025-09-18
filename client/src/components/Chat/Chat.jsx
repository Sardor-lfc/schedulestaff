import React, { useState, useEffect, useRef } from 'react'
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  useQuery,
  gql,
  useMutation,
  createHttpLink,
} from '@apollo/client'
import { Send, User, Paperclip, Users, X, MessageCircle, Loader2, Phone, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const httpLink = createHttpLink({
  uri: `${process.env.REACT_APP_SERVER_URL}/graphql/`,
});

const client = new ApolloClient({
  link: httpLink,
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
      transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 group`}
    >
      {!isUser && (
        <div className="flex-shrink-0 mr-3">
          <div
            className="w-10 h-10 rounded-full ring-2 ring-white/10 dark:ring-gray-700/50 flex items-center justify-center text-white font-semibold text-sm shadow-lg"
            style={{ backgroundColor: getAvatarColor(user), fontFamily: 'Poppins, sans-serif' }}
          >
            {getInitials(user)}
          </div>
        </div>
      )}
      <div className="flex flex-col">
        {!isUser && (
          <span className="text-xs mb-2 ml-3 text-gray-600 dark:text-gray-400 font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            {user}
          </span>
        )}
        <div
          className={`px-4 py-3 rounded-2xl max-w-[280px] sm:max-w-md transition-all duration-200 ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-md shadow-lg shadow-blue-500/25'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-bl-md shadow-sm'
          }`}
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          <p
            className={`text-sm sm:text-base leading-relaxed ${
              isUser ? 'text-white' : 'text-gray-900 dark:text-white'
            }`}
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
          >
            {content}
          </p>
        </div>
        {isUser && (
          <span className="text-xs text-right mt-2 mr-3 text-gray-500 dark:text-gray-400 font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            You
          </span>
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
      <div className="flex flex-col justify-center items-center h-full space-y-6">
        <div className="flex items-center space-x-3">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-600 dark:text-gray-400 font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            Loading messages...
          </span>
        </div>
        <div className="space-y-4 w-full max-w-md">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse flex space-x-4">
              <div className="rounded-full h-10 w-10 bg-gray-200 dark:bg-gray-700"></div>
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
      {data.messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full space-y-4 text-center">
          <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
            <MessageCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
              No messages yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
              Start a conversation by sending a message below
            </p>
          </div>
        </div>
      ) : (
        data.messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isUser={user === message.user}
          />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}

const EmployeeSelector = ({ employees, selectedEmployees, handleCheckboxChange, isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          className="absolute left-0 right-0 top-16 mx-4 z-20"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden backdrop-blur-xl">
            <div className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
              <h3 className="flex items-center text-gray-900 dark:text-white font-semibold" style={{ fontFamily: 'Poppins, sans-serif' }}>
                <Users className="mr-3 text-blue-600 dark:text-blue-400 w-5 h-5" />
                Select Recipients
              </h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            <div className="p-4 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
              {employees.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    No employees found
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {employees.map(employee => (
                    <motion.div
                      key={employee._id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex items-center p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                        selectedEmployees[employee._id]
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700/50'
                      }`}
                      onClick={() => handleCheckboxChange(employee._id)}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold mr-3 shadow-sm" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        {employee.name.charAt(0)}
                      </div>
                      <span className="text-sm flex-grow text-gray-900 dark:text-white font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                        {employee.name}
                      </span>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                        selectedEmployees[employee._id]
                          ? 'border-blue-500 bg-blue-500'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}>
                        {selectedEmployees[employee._id] && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 bg-white rounded-sm"
                          />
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
      transition={{ duration: 0.2 }}
      className="overflow-hidden"
    >
      {files.length > 0 && (
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-3">
            {files.map((file, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center bg-white dark:bg-gray-700 rounded-xl px-4 py-2 border border-gray-200 dark:border-gray-600 shadow-sm"
              >
                <Paperclip className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
                <span className="text-sm text-gray-900 dark:text-white font-medium truncate max-w-[120px]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  {file ? file.name : 'No file selected'}
                </span>
                <label className="cursor-pointer ml-3 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  Change
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, index)}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={() => removeFile(index)}
                  className="ml-2 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
                >
                  <X className="w-3 h-3 text-red-500" />
                </button>
              </motion.div>
            ))}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={addFileInput}
              className="flex items-center bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl px-4 py-2 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 transition-colors duration-200"
            >
              <Paperclip className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>Add file</span>
            </motion.button>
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
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`);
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Decorative Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-blue-600 rounded-full filter blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 -right-20 w-60 h-60 bg-indigo-600 rounded-full filter blur-3xl animation-delay-1000 animate-pulse"></div>
        <div className="absolute -bottom-40 left-1/3 w-80 h-80 bg-purple-600 rounded-full filter blur-3xl animation-delay-2000 animate-pulse"></div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full z-10 relative"
        >
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden h-[85vh] flex flex-col backdrop-blur-xl">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-5 flex justify-between items-center border-b border-blue-500/20">
            <div className="flex items-center">
              <div className="relative mr-4">
                <div className="absolute inset-0 bg-blue-400 rounded-2xl blur-md opacity-40"></div>
                <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-3 border border-white/20">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>Team Chat</h1>
                <div className="flex items-center text-blue-100 text-sm font-medium mt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  <div className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></div>
                  {employees.length} team members online
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Recipients Button */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEmployeeSelectorOpen(!isEmployeeSelectorOpen)}
                  className="relative bg-white/10 backdrop-blur-sm p-3 rounded-xl hover:bg-white/20 transition-all duration-200 border border-white/20"
                  title="Select recipients"
                >
                  <Users className="w-5 h-5 text-white" />
                  {selectedCount > 0 && (
                    <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                      {selectedCount}
                    </div>
                  )}
                </motion.button>
              </div>

              {/* User Name Input */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl py-2 px-4 flex items-center border border-white/20">
                <User className="text-blue-200 mr-3 w-4 h-4" />
                <input
                  type="text"
                  value={state.user}
                  onChange={handleNameChange}
                  className="bg-transparent border-none text-white text-sm focus:outline-none w-24 font-medium placeholder-blue-200"
                  style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                  placeholder="Your name"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white/10 backdrop-blur-sm p-3 rounded-xl hover:bg-white/20 transition-all duration-200 border border-white/20"
                  title="Voice call"
                >
                  <Phone className="w-4 h-4 text-white" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white/10 backdrop-blur-sm p-3 rounded-xl hover:bg-white/20 transition-all duration-200 border border-white/20"
                  title="Video call"
                >
                  <Video className="w-4 h-4 text-white" />
                </motion.button>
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
          <div className="flex-1 overflow-hidden bg-gray-50 dark:bg-gray-900/50 relative">
            {/* Messages pattern overlay */}
            <div className="absolute inset-0 opacity-5 dark:opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%236b7280' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3Ccircle cx='23' cy='23' r='1'/%3E%3Ccircle cx='39' cy='39' r='1'/%3E%3Ccircle cx='55' cy='55' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                backgroundSize: '60px 60px'
              }} />
            </div>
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
          <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-end gap-4">
              {/* Message Input Area */}
              <div className="flex-grow relative">
                <div className="relative rounded-2xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 transition-all duration-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    className="w-full bg-transparent border-none focus:outline-none resize-none py-4 px-5 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm leading-relaxed min-h-[52px] max-h-32"
                    placeholder="Type your message..."
                    value={state.content}
                    onChange={(e) => setState({ ...state, content: e.target.value })}
                    onKeyPress={handleKeyPress}
                    style={{
                      scrollbarWidth: 'thin',
                      scrollbarColor: 'rgba(156, 163, 175, 0.5) transparent',
                      fontFamily: 'Inter, system-ui, sans-serif'
                    }}
                  />
                  {/* Character count */}
                  {state.content.length > 100 && (
                    <div className="absolute bottom-2 right-2 text-xs text-gray-400 bg-white dark:bg-gray-800 px-2 py-1 rounded-lg">
                      {state.content.length}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {/* Attach File Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={addFileInput}
                  className="p-3 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 border border-gray-200 dark:border-gray-600"
                  title="Attach file"
                >
                  <Paperclip className="w-5 h-5" />
                </motion.button>

                {/* Send Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={state.content.trim().length === 0}
                  onClick={onSend}
                  className={`p-3 rounded-xl transition-all duration-200 ${
                    state.content.trim().length === 0
                      ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed border border-gray-200 dark:border-gray-600'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 border border-blue-500'
                  }`}
                  title={state.content.trim().length === 0 ? 'Type a message to send' : 'Send message'}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Quick Actions */}
            {state.content.length === 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 mt-3 overflow-hidden"
              >
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  Quick actions:
                </span>
                <div className="flex gap-2">
                  {['👋 Hello!', '✅ Got it', '❓ Question', '🎉 Great job!'].map((action, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setState({ ...state, content: action })}
                      className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors duration-200"
                      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                    >
                      {action}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
          </div>
        </motion.div>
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

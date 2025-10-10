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
import {
  Send,
  Paperclip,
  Users,
  X,
  MessageCircle,
  Loader2,
  Phone,
  Video,
  Smile,
  FileText,
  Image as ImageIcon,
  File,
  Search,
  MoreVertical,
  Filter,
  Star,
  Pin,
  Archive,
  Bell,
  BellOff,
  UserPlus,
  Briefcase,
  Calendar,
  Clock,
  Check,
  CheckCheck,
  ArrowLeft
} from 'lucide-react';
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
  const colors = [
    '#1e40af',
    '#0891b2',
    '#059669',
    '#7c3aed',
    '#db2777',
    '#dc2626',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

const MessageBubble = ({ message, isUser }) => {
  const { user, content, timestamp, read } = message;

  const formatTime = (time) => {
    const date = time ? new Date(time) : new Date();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      {!isUser && (
        <div className="flex-shrink-0 mr-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
            style={{ backgroundColor: getAvatarColor(user) }}
          >
            {getInitials(user)}
          </div>
        </div>
      )}
      <div className="flex flex-col max-w-[70%]">
        {!isUser && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">
              {user}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {formatTime(timestamp)}
            </span>
          </div>
        )}
        <div
          className={`px-4 py-2.5 rounded-lg ${
            isUser
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
          }`}
        >
          <p className="text-sm leading-relaxed">
            {content}
          </p>
        </div>
        {isUser && (
          <div className="flex items-center justify-end gap-2 mt-1 px-1">
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {formatTime(timestamp)}
            </span>
            {read ? (
              <CheckCheck className="w-3 h-3 text-blue-500" />
            ) : (
              <Check className="w-3 h-3 text-gray-400" />
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

const TypingIndicator = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex justify-start mb-4"
    >
      <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-2">
        <div className="flex space-x-1">
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
            className="w-1.5 h-1.5 bg-gray-500 dark:bg-gray-400 rounded-full"
          />
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
            className="w-1.5 h-1.5 bg-gray-500 dark:bg-gray-400 rounded-full"
          />
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
            className="w-1.5 h-1.5 bg-gray-500 dark:bg-gray-400 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
};

const Messages = ({ user, showTyping, searchQuery }) => {
  const { data } = useQuery(GET_MESSAGES, {
    pollInterval: 500
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [data, showTyping]);

  if (!data) {
    return (
      <div className="flex flex-col justify-center items-center h-full">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="text-sm text-gray-600 dark:text-gray-400 mt-3">Loading messages...</span>
      </div>
    );
  }

  // Filter messages based on search
  const filteredMessages = searchQuery
    ? data.messages.filter(msg =>
        msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.user.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : data.messages;

  return (
    <div className="flex flex-col p-6 h-full overflow-y-auto">
      {filteredMessages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
            <MessageCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
            {searchQuery ? 'No messages found' : 'No messages yet'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {searchQuery ? 'Try a different search term' : 'Start a conversation with your team'}
          </p>
        </div>
      ) : (
        <>
          {filteredMessages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isUser={user === message.user}
            />
          ))}
          <AnimatePresence>
            {showTyping && <TypingIndicator />}
          </AnimatePresence>
        </>
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}

const EmployeeSelector = ({ employees, selectedEmployees, handleCheckboxChange, isOpen, onClose, onViewProfile, onOpenDirectMessage }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('All');

  const departments = ['All', ...new Set(employees.map(e => e.department || 'Unknown'))];

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.position?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'All' || emp.department === filterDept;
    return matchesSearch && matchesDept;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute left-4 right-4 top-16 z-20"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Select Recipients
              </h3>
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="p-3 border-b border-gray-200 dark:border-gray-700">
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-2 mt-2">
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 max-h-80 overflow-y-auto">
              {filteredEmployees.length === 0 ? (
                <div className="text-center py-6">
                  <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No employees found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredEmployees.map(employee => (
                    <div
                      key={employee._id}
                      className={`flex items-center p-2 rounded-lg transition ${
                        selectedEmployees[employee._id]
                          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <div
                        onClick={() => handleCheckboxChange(employee._id)}
                        className="flex items-center flex-1 cursor-pointer"
                      >
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium mr-3"
                          style={{ backgroundColor: getAvatarColor(employee.name) }}
                        >
                          {employee.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {employee.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {employee.position} • {employee.department || 'No Dept'}
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                          selectedEmployees[employee._id]
                            ? 'border-blue-600 bg-blue-600'
                            : 'border-gray-300'
                        }`}>
                          {selectedEmployees[employee._id] && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/>
                            </svg>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          onClick={() => {
                            onOpenDirectMessage(employee);
                            onClose();
                          }}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                          title="Direct message"
                        >
                          <MessageCircle className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => onViewProfile(employee)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                          title="View profile"
                        >
                          <Briefcase className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    </div>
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

const EmojiPicker = ({ onEmojiSelect, isOpen, onClose }) => {
  const emojis = {
    'Recent': ['👍', '👋', '😊', '🎉', '✅', '❤️', '🔥', '💯'],
    'Smileys': ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘'],
    'Gestures': ['👍', '👎', '👊', '✊', '🤝', '👏', '🙌', '👋', '🤙', '💪'],
    'Work': ['💼', '📁', '📂', '📅', '📊', '📈', '📉', '✅', '📌', '📎'],
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-30"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-16 left-0 z-40 w-full max-w-sm"
          >
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Emoji
                </h3>
                <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="p-3 max-h-60 overflow-y-auto">
                {Object.entries(emojis).map(([category, emojiList]) => (
                  <div key={category} className="mb-3">
                    <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                      {category}
                    </h4>
                    <div className="grid grid-cols-8 gap-1">
                      {emojiList.map((emoji, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            onEmojiSelect(emoji);
                            onClose();
                          }}
                          className="text-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const FileAttachments = ({ files, handleFileChange, addFileInput, removeFile }) => {
  const getFileIcon = (fileName) => {
    if (!fileName) return File;
    const extension = fileName.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(extension)) return ImageIcon;
    if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(extension)) return FileText;
    return File;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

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
        <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 flex-wrap">
            {files.map((file, index) => {
              const FileIcon = getFileIcon(file?.name);

              return (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-white dark:bg-gray-700 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-600"
                >
                  <FileIcon className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-700 dark:text-gray-300 max-w-[100px] truncate">
                    {file ? file.name : 'No file'}
                  </span>
                  {file && file.size && (
                    <span className="text-xs text-gray-400">
                      {formatFileSize(file.size)}
                    </span>
                  )}
                  <button
                    onClick={() => removeFile(index)}
                    className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
                  >
                    <X className="w-3 h-3 text-gray-500" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};

const EmployeeProfileModal = ({ employee, isOpen, onClose }) => {
  if (!isOpen || !employee) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Employee Profile
            </h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-medium"
              style={{ backgroundColor: getAvatarColor(employee.name) }}
            >
              {getInitials(employee.name)}
            </div>
            <div>
              <h4 className="text-xl font-semibold text-gray-900 dark:text-white">
                {employee.name}
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {employee.position}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Department:</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {employee.department || 'N/A'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Status:</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                employee.employmentStatus === 'Active'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {employee.employmentStatus || 'N/A'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Work Type:</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {employee.workType || 'N/A'}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DirectMessageView = ({ employee, currentUser, onBack, messages, onSend, messageContent, setMessageContent, isTyping }) => {
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const formatTime = (time) => {
    const date = time ? new Date(time) : new Date();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  // Filter messages between current user and selected employee
  const directMessages = messages.filter(msg =>
    (msg.user === currentUser && msg.recipient === employee.name) ||
    (msg.user === employee.name && msg.recipient === currentUser)
  );

  return (
    <div className="flex flex-col h-full">
      {/* Direct Message Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>

          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium"
            style={{ backgroundColor: getAvatarColor(employee.name) }}
          >
            {getInitials(employee.name)}
          </div>

          <div className="flex-1">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {employee.name}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {employee.position} • {employee.department || 'No Department'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Direct Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-900/50">
        {directMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
              Start a conversation
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Send a message to {employee.name}
            </p>
          </div>
        ) : (
          <>
            {directMessages.map((message, index) => {
              const isUser = message.user === currentUser;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
                >
                  {!isUser && (
                    <div className="flex-shrink-0 mr-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: getAvatarColor(message.user) }}
                      >
                        {getInitials(message.user)}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col max-w-[70%]">
                    {!isUser && (
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">
                          {message.user}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                    )}
                    <div
                      className={`px-4 py-2.5 rounded-lg ${
                        isUser
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">
                        {message.content}
                      </p>
                    </div>
                    {isUser && (
                      <div className="flex items-center justify-end gap-2 mt-1 px-1">
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {formatTime(message.timestamp)}
                        </span>
                        {message.read ? (
                          <CheckCheck className="w-3 h-3 text-blue-500" />
                        ) : (
                          <Check className="w-3 h-3 text-gray-400" />
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            <AnimatePresence>
              {isTyping && <TypingIndicator />}
            </AnimatePresence>
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Direct Message Input */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-end gap-3">
          <div className="flex-grow">
            <textarea
              ref={inputRef}
              rows={1}
              className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder={`Message ${employee.name}...`}
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>

          <button
            disabled={messageContent.trim().length === 0}
            onClick={onSend}
            className={`p-2.5 rounded-lg transition ${
              messageContent.trim().length === 0
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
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
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [activeChatEmployee, setActiveChatEmployee] = useState(null);

  const inputRef = useRef(null);
  const selectedCount = Object.values(selectedEmployees).filter(Boolean).length;

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
          credentials: 'include',
        });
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

  const handleEmojiSelect = (emoji) => {
    setState({ ...state, content: state.content + emoji });
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleContentChange = (e) => {
    setState({ ...state, content: e.target.value });
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 1000);
  };

  const handleViewProfile = (employee) => {
    setSelectedEmployee(employee);
    setShowProfile(true);
  };

  const handleOpenDirectMessage = (employee) => {
    setActiveChatEmployee(employee);
  };

  const handleBackToMainChat = () => {
    setActiveChatEmployee(null);
  };

  const handleDirectMessageSend = () => {
    if (state.content.length > 0 && activeChatEmployee) {
      postMessage({
        variables: {
          ...state,
          recipient: activeChatEmployee.name
        }
      });
      setState({ ...state, content: '' });
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
      <div className="max-w-6xl mx-auto p-4 mt-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 h-[calc(100vh-9rem)] flex flex-col">
          {/* Header */}
          <div className="relative bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Team Chat
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {employees.length} members • {selectedCount} selected
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSearch(!showSearch)}
                  className={`p-2 rounded-lg transition ${
                    showSearch
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Search className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setIsEmployeeSelectorOpen(!isEmployeeSelectorOpen)}
                  className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                  title="Select recipients"
                >
                  <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  {selectedCount > 0 && (
                    <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                      {selectedCount}
                    </div>
                  )}
                </button>

                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>

                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>

                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                  <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <AnimatePresence>
              {showSearch && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3"
                >
                  <input
                    type="text"
                    placeholder="Search messages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <EmployeeSelector
              employees={employees}
              selectedEmployees={selectedEmployees}
              handleCheckboxChange={handleCheckboxChange}
              isOpen={isEmployeeSelectorOpen}
              onClose={() => setIsEmployeeSelectorOpen(false)}
              onViewProfile={handleViewProfile}
              onOpenDirectMessage={handleOpenDirectMessage}
            />
          </div>

          {/* Conditionally render Main Chat or Direct Message View */}
          {activeChatEmployee ? (
            <DirectMessageView
              employee={activeChatEmployee}
              currentUser={state.user}
              onBack={handleBackToMainChat}
              messages={[]} // This will be populated from GraphQL in a real scenario
              onSend={handleDirectMessageSend}
              messageContent={state.content}
              setMessageContent={(content) => setState({ ...state, content })}
              isTyping={isTyping}
            />
          ) : (
            <>
              {/* Messages Area */}
              <div className="flex-1 overflow-hidden bg-white dark:bg-gray-900/50">
                <Messages user={state.user} showTyping={isTyping} searchQuery={searchQuery} />
              </div>

              {/* File Attachments */}
              <FileAttachments
                files={files}
                handleFileChange={handleFileChange}
                addFileInput={addFileInput}
                removeFile={removeFile}
              />

              {/* Input Area */}
              <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
                <div className="flex items-end gap-3">
                  <div className="flex-grow relative">
                    <textarea
                      ref={inputRef}
                      rows={1}
                      className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="Type your message..."
                      value={state.content}
                      onChange={handleContentChange}
                      onKeyPress={handleKeyPress}
                    />

                    <EmojiPicker
                      isOpen={isEmojiPickerOpen}
                      onClose={() => setIsEmojiPickerOpen(false)}
                      onEmojiSelect={handleEmojiSelect}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                    >
                      <Smile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>

                    <label className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer">
                      <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <input
                        type="file"
                        onChange={(e) => {
                          addFileInput();
                          handleFileChange(e, files.length);
                        }}
                        className="hidden"
                      />
                    </label>

                    <button
                      disabled={state.content.trim().length === 0}
                      onClick={onSend}
                      className={`p-2.5 rounded-lg transition ${
                        state.content.trim().length === 0
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <EmployeeProfileModal
        employee={selectedEmployee}
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </div>
  )
}

const App = () => (
  <ApolloProvider client={client}>
    <Chat />
  </ApolloProvider>
)

export default App

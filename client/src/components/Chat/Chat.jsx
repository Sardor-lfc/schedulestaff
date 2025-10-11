import React, { useState, useEffect, useRef } from 'react';
import Messages from './Messages';
import EmployeeSelector from './EmployeeSelector';
import EmojiPicker from './EmojiPicker';
import FileAttachments from './FileAttachments';
import EmployeeProfileModal from './EmployeeProfileModal';
import DirectMessageView from './DirectMessageView';
import ChatHeader from './ChatHeader';
import MessageInput from './MessageInput';

const Chat = () => {
  const [state, setState] = useState({
    user: 'Sardor',
    content: '',
  });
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

  // Fetch employees from backend on load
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
      // TODO: Add your message sending logic here
      console.log('Sending message:', state.content, 'to recipients:', recipientIds);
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
      // TODO: Add your direct message sending logic here
      console.log('Sending direct message:', state.content, 'to:', activeChatEmployee.name);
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
          <div className="relative">
            <ChatHeader
              employees={employees}
              selectedCount={selectedCount}
              showSearch={showSearch}
              setShowSearch={setShowSearch}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isEmployeeSelectorOpen={isEmployeeSelectorOpen}
              setIsEmployeeSelectorOpen={setIsEmployeeSelectorOpen}
            />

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

          {/* Switch between main chat and direct message view */}
          {activeChatEmployee ? (
            <DirectMessageView
              employee={activeChatEmployee}
              currentUser={state.user}
              onBack={handleBackToMainChat}
              messages={[]}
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
              <div className="relative">
                <MessageInput
                  inputRef={inputRef}
                  messageContent={state.content}
                  handleContentChange={handleContentChange}
                  handleKeyPress={handleKeyPress}
                  onSend={onSend}
                  isEmojiPickerOpen={isEmojiPickerOpen}
                  setIsEmojiPickerOpen={setIsEmojiPickerOpen}
                  addFileInput={addFileInput}
                  handleFileChange={handleFileChange}
                  files={files}
                />

                <EmojiPicker
                  isOpen={isEmojiPickerOpen}
                  onClose={() => setIsEmojiPickerOpen(false)}
                  onEmojiSelect={handleEmojiSelect}
                />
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
  );
};

export default Chat;

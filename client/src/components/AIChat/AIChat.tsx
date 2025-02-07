import React, { useState } from 'react';
import { TextField, Button, Paper, Typography, IconButton } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AIChat = (props: { onLeaveBooked: () => void }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    setLoading(true);
    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);

      if (data.message.includes('Leave booked successfully')) {
        props.onLeaveBooked();
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    } finally {
      setLoading(false);
      setInput('');
    }
  };

  return (
    <Paper className="fixed bottom-4 right-4 w-96 max-h-[80vh] flex flex-col" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="p-4 border-b flex items-center gap-2">
        <SmartToyIcon />
        <Typography variant="h6">AI Assistant</Typography>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <Paper 
              className={`p-2 max-w-[80%] ${
                msg.role === 'user' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {msg.content}
            </Paper>
          </div>
        ))}
      </div>

      <div className="p-2 border-t flex gap-2">
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your command..."
          disabled={loading}
        />
        <Button 
          variant="contained" 
          onClick={handleSend}
          disabled={loading || !input.trim()}
        >
          <SendIcon />
        </Button>
      </div>
    </Paper>
  );
};

export default AIChat; 
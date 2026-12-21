import React, { useState } from 'react';
import '../styles/WhatsAppPage.css';

export default function WhatsAppPage() {
  const [selectedChat, setSelectedChat] = useState(0);
  const [messageInput, setMessageInput] = useState('');
  const [chats, setChats] = useState([
    {
      id: 1,
      name: 'Client ABC Ltd',
      phone: '+27 61 234 5678',
      lastMessage: 'Looking forward to the proposal',
      time: '14:30',
      unread: 2,
      avatar: 'C',
      messages: [
        { id: 1, sender: 'client', text: 'Hi, when can we discuss the project?', time: '10:15' },
        { id: 2, sender: 'me', text: 'Hi! I can schedule a call tomorrow at 2 PM', time: '10:45' },
        { id: 3, sender: 'client', text: 'Perfect! Looking forward to it', time: '11:00' },
        { id: 4, sender: 'client', text: 'Looking forward to the proposal', time: '14:30' },
      ]
    },
    {
      id: 2,
      name: 'John Smith',
      phone: '+27 82 111 2222',
      lastMessage: 'Thanks for the update',
      time: '09:15',
      unread: 0,
      avatar: 'J',
      messages: [
        { id: 1, sender: 'me', text: 'Hi John, project is on track', time: '08:00' },
        { id: 2, sender: 'client', text: 'Thanks for the update', time: '09:15' },
      ]
    },
    {
      id: 3,
      name: 'XYZ Enterprises',
      phone: '+27 73 999 8888',
      lastMessage: 'Please send invoice by Friday',
      time: 'Yesterday',
      unread: 0,
      avatar: 'X',
      messages: [
        { id: 1, sender: 'client', text: 'Hello, we received your quote', time: 'Yesterday 10:00' },
        { id: 2, sender: 'client', text: 'Please send invoice by Friday', time: 'Yesterday 15:30' },
      ]
    },
  ]);

  const currentChat = chats[selectedChat];

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      const updatedChats = [...chats];
      updatedChats[selectedChat].messages.push({
        id: currentChat.messages.length + 1,
        sender: 'me',
        text: messageInput,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setChats(updatedChats);
      setMessageInput('');
    }
  };

  return (
    <div className="whatsapp-page">
      <div className="whatsapp-container">
        {/* Contacts List */}
        <div className="contacts-panel">
          <div className="contacts-header">
            <h2>Messages</h2>
            <button className="new-chat-btn" title="New chat">➕</button>
          </div>

          <div className="contacts-search">
            <input
              type="text"
              placeholder="Search contacts..."
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>

          <div className="contacts-list">
            {chats.map((chat, index) => (
              <div
                key={chat.id}
                className={`contact-item ${selectedChat === index ? 'active' : ''}`}
                onClick={() => setSelectedChat(index)}
              >
                <div className="contact-avatar">{chat.avatar}</div>
                <div className="contact-info">
                  <div className="contact-name">{chat.name}</div>
                  <div className="contact-preview">{chat.lastMessage}</div>
                </div>
                <div className="contact-meta">
                  <div className="contact-time">{chat.time}</div>
                  {chat.unread > 0 && (
                    <div className="unread-badge">{chat.unread}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat View */}
        <div className="chat-panel">
          {currentChat ? (
            <>
              <div className="chat-header">
                <div className="chat-header-info">
                  <h3>{currentChat.name}</h3>
                  <p>{currentChat.phone}</p>
                </div>
                <div className="chat-header-actions">
                  <button title="Call">📞</button>
                  <button title="Video call">📹</button>
                  <button title="Info">ℹ️</button>
                </div>
              </div>

              <div className="messages-container">
                {currentChat.messages.map((msg) => (
                  <div key={msg.id} className={`message ${msg.sender}`}>
                    <div className="message-bubble">
                      <p>{msg.text}</p>
                      <span className="message-time">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="message-input-area">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="message-input"
                />
                <button className="send-btn" onClick={handleSendMessage}>📤</button>
              </div>
            </>
          ) : (
            <div className="empty-chat">
              <div className="empty-icon">💬</div>
              <p>Select a chat to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

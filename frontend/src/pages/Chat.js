import { getDatabase, ref as dbRef, push, onValue } from 'firebase/database';
import { useEffect, useState, useRef } from 'react';
import { db } from '../filebase';

const Chat = () => {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const chatContainerRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser && parsedUser.id) {
          setUser(parsedUser);
        } else {
          console.error('Dữ liệu người dùng không hợp lệ.');
        }
      } catch (error) {
        console.error('Lỗi khi phân tích dữ liệu người dùng từ localStorage:', error);
      }
    } else {
      console.warn('Không tìm thấy dữ liệu người dùng trong localStorage.');
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    const messagesRef = dbRef(db, `chats/${user.id}/messages`);

    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setMessages(Object.values(data));
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    if (!user) {
      console.error('Người dùng chưa được xác định.');
      return;
    }

    const messagesRef = dbRef(db, `chats/${user.id}/messages`);
    await push(messagesRef, {
      sender: user.id,
      content: newMessage,
      timestamp: Date.now(),
    });

    setNewMessage('');
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!user) {
    return (
      <div className="p-4 font-medium text-center text-red-500">
        Vui lòng đăng nhập để sử dụng chức năng chat.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[90vh] max-w-md mx-auto bg-white rounded-3xl shadow-2xl mt-6 mb-6 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-t-3xl">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 font-bold text-blue-600 bg-white rounded-full shadow-md">
            A
          </div>
          <span className="text-lg font-semibold text-white">Admin</span>
        </div>
      </div>

      {/* Chat Container */}
      <div
        ref={chatContainerRef}
        className="flex-1 p-5 space-y-4 overflow-y-auto bg-gradient-to-b from-gray-50 to-gray-100"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.sender === user.id ? 'justify-end' : 'justify-start'
            } items-end space-x-2 group transition-all duration-200`}
          >
            {msg.sender !== user.id && (
              <div className="flex items-center justify-center w-8 h-8 text-sm font-medium text-white bg-blue-500 rounded-full shadow-sm">
                A
              </div>
            )}
            <div
              className={`max-w-[70%] p-3 rounded-2xl shadow-md transition-transform duration-200 transform group-hover:scale-105 ${
                msg.sender === user.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-800 border border-gray-200'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.content}</p>
              <span className="block mt-1 text-xs text-gray-400 opacity-80">
                {formatTimestamp(msg.timestamp)}
              </span>
            </div>
            {msg.sender === user.id && (
              <div className="flex items-center justify-center w-8 h-8 text-sm font-medium text-white bg-gray-400 rounded-full shadow-sm">
                Y
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="flex items-center p-4 bg-white border-t shadow-inner rounded-b-3xl">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Nhắn tin..."
          className="flex-1 px-5 py-3 text-sm transition-all duration-200 bg-gray-100 border-none rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          onKeyDown={(e) => {
            if (e.key === 'Enter') sendMessage();
          }}
        />
        <button
          onClick={sendMessage}
          className="p-2 ml-3 text-white transition-all duration-200 bg-blue-600 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Chat;
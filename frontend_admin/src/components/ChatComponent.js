import { useEffect, useState, useRef } from 'react';
import { getDatabase, ref, onValue, push, remove } from 'firebase/database';
import { db } from '../firebase';
import { FiSend, FiSmile, FiPaperclip, FiTrash2 } from 'react-icons/fi';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UserService from '../service/UserService';

const ChatComponent = () => {
  const [userList, setUserList] = useState([]);
  const [userNames, setUserNames] = useState({});
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [newMessages, setNewMessages] = useState({});

  const messagesEndRef = useRef(null);

  // Fetch user list and names
  useEffect(() => {
    const chatsRef = ref(db, 'chats');
    onValue(
      chatsRef,
      (snapshot) => {
        const data = snapshot.val();
        const users = data ? Object.keys(data) : [];
        setUserList(users);
      },
      (error) => {
        toast.error('Không thể tải danh sách cuộc trò chuyện.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    );

    const fetchUsers = async () => {
      try {
        const result = await UserService.getList();
        const users = Array.isArray(result.users) ? result.users : [];
        const nameMap = {};
        users.forEach((user) => {
          const userId = user.id.toString();
          nameMap[userId] = user.name || user.email?.split('@')[0] || `User ${userId}`;
        });
        setUserNames(nameMap);
      } catch (error) {
        toast.error('Không thể tải danh sách người dùng.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    };

    fetchUsers();
  }, []);

  // Monitor new messages for unread indicator
  useEffect(() => {
    const unsubscribeList = userList.map((userId) => {
      if (userId === 'admin') return null;
      const messagesRef = ref(db, `chats/${userId}/messages`);
      return onValue(
        messagesRef,
        (snapshot) => {
          const data = snapshot.val();
          if (data && selectedUserId !== userId) {
            const latestMessage = Object.values(data).pop();
            if (latestMessage.sender !== 'admin') {
              setNewMessages((prev) => ({
                ...prev,
                [userId]: true,
              }));
            }
          }
        },
        (error) => {
          console.error('Lỗi khi theo dõi tin nhắn:', error);
        }
      );
    });

    return () => unsubscribeList.forEach((unsubscribe) => unsubscribe && unsubscribe());
  }, [userList, selectedUserId]);

  // Fetch messages for selected user
  useEffect(() => {
    if (!selectedUserId) return;

    const messagesRef = ref(db, `chats/${selectedUserId}/messages`);
    const unsubscribe = onValue(
      messagesRef,
      (snapshot) => {
        const data = snapshot.val();
        setMessages(data ? Object.values(data) : []);
        setNewMessages((prev) => ({
          ...prev,
          [selectedUserId]: false,
        }));
      },
      (error) => {
        toast.error('Không thể tải tin nhắn.', { position: 'top-right', autoClose: 3000 });
      }
    );

    return () => unsubscribe();
  }, [selectedUserId]);

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUserId) return;

    const messagesRef = ref(db, `chats/${selectedUserId}/messages`);
    try {
      await push(messagesRef, {
        sender: 'admin',
        content: newMessage,
        timestamp: Date.now(),
      });
      setNewMessage('');
    } catch (error) {
      toast.error('Không thể gửi tin nhắn.', { position: 'top-right', autoClose: 3000 });
    }
  };

  // Delete chat
  const deleteChat = async () => {
    if (!selectedUserId) return;

    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa cuộc trò chuyện với ${
          userNames[selectedUserId] || `User ${selectedUserId}`
        }?`
      )
    ) {
      const chatRef = ref(db, `chats/${selectedUserId}`);
      try {
        await remove(chatRef);
        toast.success('Xóa cuộc trò chuyện thành công!', {
          position: 'top-right',
          autoClose: 3000,
        });
        setSelectedUserId(null);
        setMessages([]);
        setNewMessages((prev) => {
          const updated = { ...prev };
          delete updated[selectedUserId];
          return updated;
        });
      } catch (error) {
        toast.error('Không thể xóa cuộc trò chuyện.', { position: 'top-right', autoClose: 3000 });
      }
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Handle user selection and clear unread indicator
  const handleSelectUser = (userId) => {
    setSelectedUserId(userId);
    setNewMessages((prev) => ({
      ...prev,
      [userId]: false,
    }));
  };

  return (
    <div className="flex h-screen font-sans bg-gray-100">
      {/* Sidebar */}
      <div className="flex flex-col bg-white shadow-xl w-72 rounded-l-2xl">
        <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-tl-2xl">
          <h2 className="text-xl font-bold text-white">Tin nhắn</h2>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {userList.map((userId) => (
            <li
              key={userId}
              className={`flex items-center p-4 cursor-pointer transition-all duration-200 hover:bg-blue-50 ${
                selectedUserId === userId ? 'bg-blue-100' : ''
              }`}
              onClick={() => handleSelectUser(userId)}
            >
              <div className="relative flex items-center justify-center w-12 h-12 text-lg font-semibold text-white rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                {userNames[userId]?.[0]?.toUpperCase() || userId[0].toUpperCase()}
                {newMessages[userId] && (
                  <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                )}
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-gray-800">
                  {userNames[userId] || `User ${userId}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Chat Area */}
      <div className="flex flex-col flex-1 bg-white shadow-xl rounded-r-2xl">
        {selectedUserId ? (
          <>
            <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200 rounded-tr-2xl">
              <div className="flex items-center">
                <div className="relative flex items-center justify-center w-10 h-10 font-semibold text-white rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                  {userNames[selectedUserId]?.[0]?.toUpperCase() || selectedUserId[0].toUpperCase()}
                </div>
                <div className="ml-3">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {userNames[selectedUserId] || `User ${selectedUserId}`}
                  </h2>
                </div>
              </div>
              <button
                onClick={deleteChat}
                className="flex items-center px-2 py-1 text-sm text-white transition-all duration-200 bg-red-600 rounded-lg hover:bg-red-700"
              >
                <FiTrash2 className="mr-1" /> Xóa
              </button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-gray-50 to-gray-100">
              <div className="space-y-4">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.sender === 'admin' ? 'justify-end' : 'justify-start'
                    } items-end space-x-2 group transition-all duration-200`}
                  >
                    {msg.sender !== 'admin' && (
                      <div className="flex items-center justify-center w-8 h-8 text-sm font-medium text-white bg-blue-500 rounded-full shadow-sm">
                        {userNames[selectedUserId]?.[0]?.toUpperCase() || selectedUserId[0].toUpperCase()}
                      </div>
                    )}
                    <div
                      className={`max-w-[70%] p-3 rounded-2xl shadow-md transition-transform duration-200 transform group-hover:scale-105 ${
                        msg.sender === 'admin'
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                          : 'bg-white text-gray-800 border border-gray-200'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <span className="block mt-1 text-xs text-gray-400 opacity-80">
                        {formatTimestamp(msg.timestamp)}
                      </span>
                    </div>
                    {msg.sender === 'admin' && (
                      <div className="flex items-center justify-center w-8 h-8 text-sm font-medium text-white bg-gray-400 rounded-full shadow-sm">
                        A
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div ref={messagesEndRef} />
            </div>

            <div className="flex items-center p-4 bg-white border-t shadow-inner rounded-br-2xl">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 px-5 py-3 text-sm transition-all duration-200 bg-gray-100 border-none rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Nhập tin nhắn..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              />
              <button
                onClick={sendMessage}
                className="p-2 ml-3 text-white transition-all duration-200 bg-blue-600 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <FiSend size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center flex-1">
            <p className="text-lg font-medium text-gray-500">Chọn cuộc trò chuyện để bắt đầu chat</p>
          </div>
        )}
      </div>
      <ToastContainer />
    </div>
  );
};

export default ChatComponent;
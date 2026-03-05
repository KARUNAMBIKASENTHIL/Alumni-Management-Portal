import { useState, useEffect, useRef } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';

const Chat = () => {
    const { user } = useAuth();
    const { socket, onlineUsers } = useSocket();
    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [collegeUsers, setCollegeUsers] = useState([]);
    const [typing, setTyping] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        API.get('/chat').then(res => setConversations(res.data)).catch(() => { });
        API.get('/users/college').then(res => setCollegeUsers(res.data.filter(u => u._id !== user._id))).catch(() => { });
    }, []);

    useEffect(() => {
        if (selectedUser) {
            API.get(`/chat/${selectedUser._id}`).then(res => setMessages(res.data)).catch(() => { });
        }
    }, [selectedUser]);

    useEffect(() => {
        if (!socket) return;
        socket.on('receiveMessage', (msg) => {
            if (selectedUser && (msg.senderId === selectedUser._id)) {
                setMessages(prev => [...prev, msg]);
            }
            // Refresh conversations
            API.get('/chat').then(res => setConversations(res.data)).catch(() => { });
        });
        socket.on('userTyping', (data) => {
            if (selectedUser && data.userId === selectedUser._id) setTyping(true);
        });
        socket.on('userStopTyping', (data) => {
            if (selectedUser && data.userId === selectedUser._id) setTyping(false);
        });
        return () => {
            socket.off('receiveMessage');
            socket.off('userTyping');
            socket.off('userStopTyping');
        };
    }, [socket, selectedUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = () => {
        if (!newMessage.trim() || !selectedUser || !socket) return;
        socket.emit('sendMessage', { receiverId: selectedUser._id, message: newMessage });
        setMessages(prev => [...prev, { senderId: user._id, receiverId: selectedUser._id, message: newMessage, createdAt: new Date() }]);
        setNewMessage('');
        socket.emit('stopTyping', { receiverId: selectedUser._id });
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);
        if (socket && selectedUser) {
            socket.emit('typing', { receiverId: selectedUser._id });
            clearTimeout(window._typingTimeout);
            window._typingTimeout = setTimeout(() => socket.emit('stopTyping', { receiverId: selectedUser._id }), 1500);
        }
    };

    const isOnline = (userId) => onlineUsers.includes(userId);

    // Merge conversation users & college users for sidebar
    const chatContacts = [...new Map(
        [...conversations.map(c => c.user), ...collegeUsers].filter(Boolean).map(u => [u._id, u])
    ).values()];

    return (
        <div className="flex h-[calc(100vh-8rem)] gap-4">
            {/* Contact list */}
            <div className="w-80 card p-0 overflow-hidden flex flex-col shrink-0">
                <div className="p-4 border-b border-dark-border">
                    <h2 className="text-lg font-bold text-white">Messages</h2>
                    <p className="text-xs text-gray-500">{onlineUsers.length} online</p>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {chatContacts.map(contact => (
                        <button key={contact._id} onClick={() => setSelectedUser(contact)}
                            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-dark-hover transition-colors text-left ${selectedUser?._id === contact._id ? 'bg-dark-hover' : ''}`}>
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                                    {contact.name?.charAt(0)}
                                </div>
                                {isOnline(contact._id) && <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-dark-card" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{contact.name}</p>
                                <p className="text-xs text-gray-500 truncate">{contact.role}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat area */}
            <div className="flex-1 card p-0 overflow-hidden flex flex-col">
                {selectedUser ? (
                    <>
                        <div className="p-4 border-b border-dark-border flex items-center gap-3">
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                                    {selectedUser.name?.charAt(0)}
                                </div>
                                {isOnline(selectedUser._id) && <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-dark-card" />}
                            </div>
                            <div>
                                <p className="font-semibold text-white">{selectedUser.name}</p>
                                <p className="text-xs text-gray-500">{isOnline(selectedUser._id) ? 'Online' : 'Offline'}{typing ? ' · Typing...' : ''}</p>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.senderId === user._id ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm ${msg.senderId === user._id ? 'bg-primary text-white rounded-br-md' : 'bg-dark-hover text-gray-300 rounded-bl-md'}`}>
                                        {msg.message}
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 border-t border-dark-border flex gap-3">
                            <input
                                value={newMessage}
                                onChange={handleTyping}
                                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                className="input-field"
                                placeholder="Type a message..."
                            />
                            <button onClick={sendMessage} className="btn-primary px-4">
                                <HiOutlinePaperAirplane className="w-5 h-5" />
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-2xl bg-dark-hover flex items-center justify-center mx-auto mb-4">
                                <HiOutlinePaperAirplane className="w-8 h-8 text-gray-600" />
                            </div>
                            <p className="font-medium">Select a conversation</p>
                            <p className="text-sm text-gray-600">Choose someone from your college to chat with</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;

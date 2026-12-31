import React, { useState, useEffect, useRef } from "react";
import { chatMessagesStyles as s } from "../../assets/dummyStyles";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { useLocation } from "react-router-dom";
import axios from "axios";
import API_URL from "../../config";
import Navbar from "../../components/common/Navbar";
import {
  HiOutlineChatAlt2,
  HiOutlineTrash,
  HiChevronLeft,
  HiPaperAirplane,
} from "react-icons/hi";

const ChatMessages = () => {
  const { user, token } = useAuth();
  const { activeChat, socket, setActiveChat, joinChat, sendMessage } = useChat();
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch conversations
  useEffect(() => {
    const fetchConversations = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${API_URL}/api/chat/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const fetchedConversations = Array.isArray(res.data) ? res.data : [];
        setConversations(fetchedConversations);

        if (location.state?.chat) {
          const existingChat = fetchedConversations.find(
            (c) => c._id === location.state.chat._id
          );
          if (existingChat) {
            setActiveChat(existingChat);
          } else {
            setConversations((prev) => [location.state.chat, ...prev]);
            setActiveChat(location.state.chat);
          }
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching conversations:", err);
        setLoading(false);
      }
    };

    fetchConversations();
  }, [token, location.state, setActiveChat]);

  // Fetch messages for active chat
  useEffect(() => {
    if (!activeChat?._id) return;

    const fetchMessages = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/chat/${activeChat._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessages(res.data.messages || []);
        joinChat(activeChat._id);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };

    fetchMessages();
  }, [activeChat, token, joinChat]);

  // Listen for real-time incoming messages (with deduplication)
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (data) => {
      if (activeChat && data.chatId === activeChat._id) {
        setMessages((prev) => {
          const incomingId = data._id || data.id;
          if (incomingId && prev.some((m) => (m._id || m.id) === incomingId)) {
            return prev;
          }
          return [...prev, data];
        });
      }

      setConversations((prev) =>
        prev.map((c) =>
          c._id === data.chatId
            ? { ...c, messages: [...(c.messages || []), data] }
            : c
        )
      );
    };

    socket.on("receiveMessage", handleReceiveMessage);
    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [socket, activeChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (activeChat) {
      const timer = setTimeout(() => scrollToBottom(), 100);
      return () => clearTimeout(timer);
    }
  }, [activeChat]);

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const textToSend = newMessage.trim();
    setNewMessage("");

    try {
      const res = await axios.post(
        `${API_URL}/api/chat/send`,
        {
          chatId: activeChat._id,
          text: textToSend,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.newMessage) {
        const savedMsg = res.data.newMessage;

        // Immediately show in UI (deduped if socket echoes it back)
        setMessages((prev) => {
          const savedId = savedMsg._id || savedMsg.id;
          if (savedId && prev.some((m) => (m._id || m.id) === savedId)) {
            return prev;
          }
          return [...prev, savedMsg];
        });

        setConversations((prev) =>
          prev.map((c) =>
            c._id === activeChat._id
              ? { ...c, messages: [...(c.messages || []), savedMsg] }
              : c
          )
        );

        sendMessage(
          activeChat._id,
          textToSend,
          savedMsg._id,
          savedMsg.createdAt
        );
      }
      scrollToBottom();
    } catch (err) {
      console.error("Error sending message:", err);
      setNewMessage(textToSend);
    }
  };

  // Delete entire conversation
  const handleDeleteChat = async (e, chatId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this chat?")) return;

    try {
      await axios.delete(`${API_URL}/api/chat/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations((prev) => prev.filter((c) => c._id !== chatId));
      if (activeChat?._id === chatId) {
        setActiveChat(null);
      }
    } catch (err) {
      console.error("Error deleting chat:", err);
    }
  };

  // Delete a single message
  const handleDeleteMessage = async (chatId, messageId) => {
    if (!messageId) return;
    if (!window.confirm("Delete this message?")) return;

    try {
      const res = await axios.delete(
        `${API_URL}/api/chat/${chatId}/message/${messageId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessages(res.data.chat?.messages || []);
    } catch (err) {
      console.error("Error deleting message:", err);
    }
  };

  // Safely get the chat partner
  const getChatPartner = (chat) => {
    if (!chat) return null;
    const buyerId = chat.buyer?._id || chat.buyer;
    return String(user?._id) === String(buyerId) ? chat.seller : chat.buyer;
  };

  if (loading) {
    return (
      <div className={s.loaderFullPage}>
        <div className={s.loader}></div>
      </div>
    );
  }

  return (
    <div
      className={`${s.chatContainer} ${
        user?.role === "seller" ? s.chatContainerSeller : s.chatContainerNonSeller
      }`}
    >
      {user?.role !== "seller" && <Navbar />}

      <div className={s.chatWrapper}>
        {/* Sidebar */}
        <div className={`${s.sidebar} ${activeChat ? s.sidebarHidden : ""}`}>
          <div className={s.sidebarHeader}>
            <h2 className={s.sidebarTitle}>Messages</h2>
          </div>

          <div className={s.sidebarContent}>
            {conversations.length === 0 ? (
              <div className={s.emptyConversations}>
                <HiOutlineChatAlt2 className={s.emptyIcon} />
                <p>No conversations yet</p>
              </div>
            ) : (
              conversations.map((chat) => {
                const partner = getChatPartner(chat);
                return (
                  <div
                    key={chat._id}
                    className={`${s.conversationItem} ${
                      activeChat?._id === chat._id ? s.conversationItemActive : ""
                    }`}
                    onClick={() => setActiveChat(chat)}
                  >
                    <div className={s.avatar}>
                      {partner?.profilePic ? (
                        <img
                          className={s.avatarImg}
                          src={partner.profilePic}
                          alt={partner?.name || "User"}
                        />
                      ) : (
                        partner?.name?.charAt(0)?.toUpperCase() || "?"
                      )}
                    </div>

                    <div className={s.conversationInfo}>
                      <div className={s.conversationName}>
                        {partner?.name || "Unknown User"}
                      </div>
                      <div className={s.conversationPreview}>
                        {chat.messages?.at(-1)?.text || "Started a conversation"}
                      </div>
                    </div>

                    <button
                      className={s.deleteChatButton}
                      onClick={(e) => handleDeleteChat(e, chat._id)}
                      title="Delete Conversation"
                    >
                      <HiOutlineTrash />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className={s.chatArea}>
          {activeChat ? (
            <>
              <div className={s.chatHeader}>
                <div className={s.chatHeaderLeft}>
                  <button
                    className={s.backButton}
                    onClick={() => setActiveChat(null)}
                  >
                    <HiChevronLeft size={24} />
                  </button>
                  <div className={s.avatar}>
                    {getChatPartner(activeChat)?.profilePic ? (
                      <img
                        className={s.avatarImg}
                        src={getChatPartner(activeChat).profilePic}
                        alt={getChatPartner(activeChat)?.name || "User"}
                      />
                    ) : (
                      getChatPartner(activeChat)?.name?.charAt(0)?.toUpperCase() ||
                      "?"
                    )}
                  </div>
                  <div className={s.chatPartnerName}>
                    {getChatPartner(activeChat)?.name || "Unknown User"}
                  </div>
                </div>
              </div>

              <div className={s.messagesArea}>
                {messages.map((msg, idx) => {
                  const senderId = msg.sender?._id || msg.sender;
                  const isOwn = String(senderId) === String(user?._id);

                  return (
                    <div
                      key={msg._id || msg.id || idx}
                      className={`${s.messageBubble} ${
                        isOwn ? s.messageOwn : s.messageOther
                      }`}
                    >
                      <div className={s.messageContent}>
                        {msg.image && (
                          <div className={s.messageImageWrapper}>
                            <img
                              src={msg.image}
                              alt="Property Reference"
                              className={s.messageImage}
                            />
                          </div>
                        )}
                        <div className={s.messageText}>{msg.text}</div>
                        {isOwn && (
                          <button
                            className={s.deleteMessageButton}
                            onClick={() =>
                              handleDeleteMessage(
                                activeChat._id,
                                msg._id || msg.id
                              )
                            }
                            title="Delete Message"
                          >
                            <HiOutlineTrash size={14} />
                          </button>
                        )}
                      </div>
                      <span className={s.messageTime}>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form className={s.messageForm} onSubmit={handleSendMessage}>
                <input
                  type="text"
                  className={s.messageInput}
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" className={s.sendButton}>
                  <HiPaperAirplane className={s.sendIcon} />
                </button>
              </form>
            </>
          ) : (
            <div className={s.noChatSelected}>
              <HiOutlineChatAlt2 className={s.noChatIcon} />
              <h3 className={s.noChatTitle}>Your Messages</h3>
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessages;
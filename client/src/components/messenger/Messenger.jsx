import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import moment from "moment";
import "./messenger.scss";

const Messenger = ({ onClose }) => {
  const { currentUser } = useContext(AuthContext);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [showConversations, setShowConversations] = useState(true);
  const messagesEndRef = useRef(null);

  const { isLoading: convLoading, data: conversations } = useQuery(
    ["conversations"],
    () =>
      makeRequest.get("/messages/conversations").then((res) => res.data)
  );

  const { isLoading: msgLoading, data: messages, refetch: refetchMessages } = useQuery(
    ["messages", selectedConversation?.otherUserId],
    () =>
      makeRequest.get(`/messages/${selectedConversation?.otherUserId}`).then((res) => res.data),
    { enabled: !!selectedConversation }
  );

  const queryClient = useQueryClient();

  const sendMessageMutation = useMutation(
    (message) => makeRequest.post("/messages", message),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["messages", selectedConversation?.otherUserId]);
        queryClient.invalidateQueries(["conversations"]);
        setNewMessage("");
      },
    }
  );

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && selectedConversation) {
      sendMessageMutation.mutate({
        receiverId: selectedConversation.otherUserId,
        text: newMessage,
      });
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (selectedConversation) {
      refetchMessages();
    }
  }, [selectedConversation, refetchMessages]);

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    setShowConversations(false);
  };

  const handleBack = () => {
    setShowConversations(true);
    setSelectedConversation(null);
  };

  return (
    <div className="messenger-modal">
      <div className="messenger-container">
        <div className="messenger-header">
          {selectedConversation && !showConversations && (
            <ArrowBackIcon className="back-icon" onClick={handleBack} />
          )}
          <h2>消息</h2>
          <CloseIcon className="close-icon" onClick={onClose} />
        </div>

        <div className="messenger-content">
          {showConversations ? (
            <div className="conversations-list">
              {convLoading ? (
                <div className="loading">加载中...</div>
              ) : conversations?.length > 0 ? (
                conversations.map((conv) => (
                  <div
                    className="conversation-item"
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                  >
                    <img
                      src={
                        conv.otherUserProfilePic
                          ? `/upload/${conv.otherUserProfilePic}`
                          : "/default-avatar.png"
                      }
                      alt=""
                    />
                    <div className="conversation-info">
                      <span className="name">{conv.otherUserName}</span>
                      <span className="last-message">{conv.lastMessage}</span>
                    </div>
                    <span className="time">
                      {conv.lastMessageTime && moment(conv.lastMessageTime).fromNow()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="no-conversations">暂无对话</div>
              )}
            </div>
          ) : (
            <div className="chat-container">
              <div className="chat-header">
                <Link
                  to={`/profile/${selectedConversation?.otherUserId}`}
                  onClick={onClose}
                  className="user-link"
                >
                  <img
                    src={
                      selectedConversation?.otherUserProfilePic
                        ? `/upload/${selectedConversation.otherUserProfilePic}`
                        : "/default-avatar.png"
                    }
                    alt=""
                  />
                  <span>{selectedConversation?.otherUserName}</span>
                </Link>
              </div>

              <div className="messages-list">
                {msgLoading ? (
                  <div className="loading">加载中...</div>
                ) : (
                  messages?.map((msg) => (
                    <div
                      className={`message ${
                        msg.senderId === currentUser.id ? "own" : ""
                      }`}
                      key={msg.id}
                    >
                      <div className="message-content">
                        <p>{msg.text}</p>
                        <span className="time">
                          {moment(msg.createdAt).fromNow()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="message-input" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  placeholder="输入消息..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  <SendIcon />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messenger;

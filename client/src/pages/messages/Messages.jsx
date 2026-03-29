import { useState, useEffect, useRef } from "react";
import "./messages.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import SendIcon from "@mui/icons-material/Send";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import moment from "moment";

const Messages = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const messagesEndRef = useRef(null);

  const queryClient = useQueryClient();

  const { data: conversations, isLoading: conversationsLoading } = useQuery(
    ["conversations"],
    () => makeRequest.get("/messages/conversations").then((res) => res.data)
  );

  const { data: messages, isLoading: messagesLoading } = useQuery(
    ["messages", selectedUser?.id],
    () => makeRequest.get("/messages/" + selectedUser?.id).then((res) => res.data),
    { enabled: !!selectedUser }
  );

  const mutation = useMutation(
    (newMessage) => makeRequest.post("/messages", newMessage),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["messages", selectedUser?.id]);
        queryClient.invalidateQueries(["conversations"]);
        queryClient.invalidateQueries(["messageCount"]);
      },
    }
  );

  const markAsReadMutation = useMutation(
    (userId) => makeRequest.put("/messages/read/" + userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["conversations"]);
        queryClient.invalidateQueries(["messageCount"]);
      },
    }
  );

  useEffect(() => {
    if (selectedUser) {
      markAsReadMutation.mutate(selectedUser.id);
    }
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim() && selectedUser) {
      mutation.mutate({
        receiverId: selectedUser.id,
        content: messageText.trim(),
      });
      setMessageText("");
    }
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setShowMobileChat(true);
  };

  const handleBack = () => {
    setShowMobileChat(false);
  };

  return (<div className="messages-page">
      <div className={`conversations-list ${showMobileChat ? 'hidden-mobile' : ''}`}>
        <div className="list-header">
          <h2>消息</h2>
        </div>
        <div className="conversations">
          {conversationsLoading ? (<div className="loading">加载中...</div>) : conversations?.length === 0 ? (<div className="empty-state">
              <p>暂无消息</p>
            </div>) : (
            conversations?.map((conversation) => (<div
                key={conversation.userId}
                className={`conversation-item ${selectedUser?.id === conversation.userId ? 'active' : ''}`}
                onClick={() => handleSelectUser(conversation)}
              >
                <img src={"/upload/" + conversation.profilePic} alt="" />
                <div className="conversation-info">
                  <div className="conversation-top">
                    <span className="name">{conversation.name}</span>
                    <span className="time">
                      {moment(conversation.lastMessageTime).fromNow()}
                    </span>
                  </div>
                  <div className="conversation-bottom">
                    <span className="last-message">{conversation.lastMessage}</span>
                    {conversation.unreadCount > 0 && (<span className="unread-badge">{conversation.unreadCount}</span>)}
                  </div>
                </div>
              </div>))
          )}
        </div>
      </div>

      <div className={`chat-area ${!showMobileChat ? 'hidden-mobile' : ''}`}>
        {selectedUser ? (<>
            <div className="chat-header">
              <ArrowBackIcon className="back-btn" onClick={handleBack} />
              <img src={"/upload/" + selectedUser.profilePic} alt="" />
              <span className="name">{selectedUser.name}</span>
            </div>
            <div className="messages-container">
              {messagesLoading ? (<div className="loading">加载中...</div>) : messages?.length === 0 ? (<div className="empty-state">
                  <p>开始对话吧</p>
                </div>) : (
                messages?.map((message) => (<div
                    key={message.id}
                    className={`message ${message.isSender ? 'sent' : 'received'}`}
                  >
                    <div className="message-content">
                      <p>{message.content}</p>
                      <span className="message-time">
                        {moment(message.createdAt).format("HH:mm")}
                      </span>
                    </div>
                  </div>))
              )}
              <div ref={messagesEndRef} />
            </div>
            <form className="message-input-container" onSubmit={handleSendMessage}>
              <input
                type="text"
                placeholder="输入消息..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
              />
              <button type="submit">
                <SendIcon />
              </button>
            </form>
          </>) : (<div className="no-selection">
            <p>选择一个对话开始聊天</p>
          </div>)}
      </div>
    </div>);
};

export default Messages;

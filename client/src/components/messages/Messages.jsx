import "./messages.scss";
import { useState, useEffect, useRef } from "react";
import { makeRequest } from "../../axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import SendIcon from "@mui/icons-material/Send";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import moment from "moment";

const Messages = ({ onClose }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: conversations, isLoading: convLoading } = useQuery(
    ["conversations"],
    () => makeRequest.get("/messages/conversations").then((res) => res.data)
  );

  const { data: messages, isLoading: msgLoading } = useQuery(
    ["messages", selectedUser?.id],
    () => makeRequest.get(`/messages/${selectedUser.id}`).then((res) => res.data),
    { enabled: !!selectedUser }
  );

  const sendMutation = useMutation(
    (newMessage) => makeRequest.post("/messages", newMessage),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["messages", selectedUser?.id]);
        queryClient.invalidateQueries(["conversations"]);
        setMessageInput("");
      },
    }
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedUser) return;

    sendMutation.mutate({
      receiverId: selectedUser.id,
      content: messageInput.trim(),
    });
  };

  return (
    <div className="messages">
      {!selectedUser ? (
        <div className="conversationsList">
          <div className="header">
            <h3>消息</h3>
          </div>
          <div className="conversations">
            {convLoading ? (
              <div className="loading">加载中...</div>
            ) : conversations?.length === 0 ? (
              <div className="empty">暂无消息</div>
            ) : (
              conversations?.map((conv) => (
                <div
                  key={conv.id}
                  className="conversation"
                  onClick={() => setSelectedUser(conv)}
                >
                  <div className="userImg">
                    <img
                      src={conv.profilePic ? "/upload/" + conv.profilePic : "/upload/default.png"}
                      alt=""
                    />
                    {conv.unreadCount > 0 && (
                      <span className="badge">{conv.unreadCount}</span>
                    )}
                  </div>
                  <div className="info">
                    <span className="name">{conv.name}</span>
                    <p className="lastMessage">{conv.lastMessage}</p>
                  </div>
                  <span className="time">
                    {moment(conv.lastMessageTime).fromNow()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="chat">
          <div className="chatHeader">
            <ArrowBackIcon onClick={() => setSelectedUser(null)} />
            <Link to={`/profile/${selectedUser.id}`} className="userInfo">
              <img
                src={selectedUser.profilePic ? "/upload/" + selectedUser.profilePic : "/upload/default.png"}
                alt=""
              />
              <span>{selectedUser.name}</span>
            </Link>
          </div>

          <div className="chatMessages">
            {msgLoading ? (
              <div className="loading">加载中...</div>
            ) : (
              messages?.map((msg) => (
                <div
                  key={msg.id}
                  className={`message ${msg.senderId === selectedUser.id ? "received" : "sent"}`}
                >
                  <div className="content">
                    <p>{msg.content}</p>
                    <span className="time">
                      {moment(msg.createdAt).format("HH:mm")}
                    </span>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chatInput" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="输入消息..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
            />
            <button type="submit" disabled={!messageInput.trim()}>
              <SendIcon />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Messages;

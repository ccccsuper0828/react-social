import "./notifications.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import moment from "moment";
import { Link } from "react-router-dom";
import FavoriteOutlinedIcon from "@mui/icons-material/FavoriteOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";

const Notifications = () => {
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery(
    ["notifications"],
    () => makeRequest.get("/notifications").then((res) => res.data)
  );

  const markAsReadMutation = useMutation(
    (id) => makeRequest.put("/notifications/read/" + id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["notifications"]);
        queryClient.invalidateQueries(["notificationCount"]);
      },
    }
  );

  const markAllAsReadMutation = useMutation(
    () => makeRequest.put("/notifications/readall"),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["notifications"]);
        queryClient.invalidateQueries(["notificationCount"]);
      },
    }
  );

  const handleMarkAsRead = (id) => {
    markAsReadMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "like":
        return <FavoriteOutlinedIcon style={{ color: "#e74c3c" }} />;
      case "comment":
        return <ChatBubbleOutlineOutlinedIcon style={{ color: "#3498db" }} />;
      case "follow":
        return <PersonAddOutlinedIcon style={{ color: "#2ecc71" }} />;
      case "message":
        return <EmailOutlinedIcon style={{ color: "#f39c12" }} />;
      default:
        return null;
    }
  };

  const getNotificationText = (notification) => {
    switch (notification.type) {
      case "like":
        return "赞了你的帖子";
      case "comment":
        return "评论了你的帖子";
      case "follow":
        return "关注了你";
      case "message":
        return "给你发了消息";
      default:
        return "";
    }
  };

  return (<div className="notifications-page">
    <div className="notifications-container">
      <div className="page-header">
        <h2>通知</h2>
        {notifications?.some((n) => !n.isRead) && (<button className="mark-all-btn" onClick={handleMarkAllAsRead}>
            全部标为已读
          </button>)}
      </div>
      <div className="notifications-list">
        {isLoading ? (<div className="loading">加载中...</div>) : notifications?.length === 0 ? (<div className="empty-state">
            <p>暂无通知</p>
          </div>) : (
          notifications?.map((notification) => (<div
              key={notification.id}
              className={`notification-item ${!notification.isRead ? "unread" : ""}`}
              onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
            >
              <div className="notification-icon">
                {getNotificationIcon(notification.type)}
              </div>
              <Link
                to={`/profile/${notification.fromUserId}`}
                className="notification-content"
              >
                <img src={"/upload/" + notification.profilePic} alt="" />
                <div className="notification-info">
                  <p>
                    <span className="name">{notification.name}</span>
                    <span className="action"> {getNotificationText(notification)}</span>
                  </p>
                  <span className="time">
                    {moment(notification.createdAt).fromNow()}
                  </span>
                </div>
              </Link>
              {!notification.isRead && <div className="unread-dot" />}
            </div>))
        )}
      </div>
    </div>
  </div>);
};

export default Notifications;

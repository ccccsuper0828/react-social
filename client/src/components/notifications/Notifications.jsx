import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { Link } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import FavoriteOutlinedIcon from "@mui/icons-material/FavoriteOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import moment from "moment";
import "./notifications.scss";

const Notifications = ({ onClose }) => {
  const queryClient = useQueryClient();

  const { isLoading, error, data: notifications } = useQuery(
    ["notifications"],
    () => makeRequest.get("/notifications").then((res) => res.data)
  );

  const { data: unreadData } = useQuery(
    ["notificationsUnread"],
    () => makeRequest.get("/notifications/unread/count").then((res) => res.data)
  );

  const markReadMutation = useMutation(
    () => makeRequest.put("/notifications/read"),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["notifications"]);
        queryClient.invalidateQueries(["notificationsUnread"]);
      },
    }
  );

  const handleMarkAllRead = () => {
    markReadMutation.mutate();
  };

  const getNotificationContent = (notification) => {
    switch (notification.type) {
      case "like":
        return {
          icon: <FavoriteOutlinedIcon style={{ color: "#ff6b6b" }} />,
          text: "赞了你的帖子",
          link: `/profile/${notification.fromUserId}`,
        };
      case "comment":
        return {
          icon: <ChatBubbleOutlineOutlinedIcon style={{ color: "#5271ff" }} />,
          text: "评论了你的帖子",
          link: `/profile/${notification.fromUserId}`,
        };
      case "follow":
        return {
          icon: <PersonAddOutlinedIcon style={{ color: "#4caf50" }} />,
          text: "关注了你",
          link: `/profile/${notification.fromUserId}`,
        };
      default:
        return {
          icon: null,
          text: "",
          link: "#",
        };
    }
  };

  return (
    <div className="notifications-modal">
      <div className="notifications-container">
        <div className="notifications-header">
          <h2>通知</h2>
          <div className="header-actions">
            {unreadData?.count > 0 && (
              <button className="mark-read-btn" onClick={handleMarkAllRead}>
                全部已读
              </button>
            )}
            <CloseIcon className="close-icon" onClick={onClose} />
          </div>
        </div>

        <div className="notifications-content">
          {isLoading ? (
            <div className="loading">加载中...</div>
          ) : error ? (
            <div className="error">加载失败</div>
          ) : notifications?.length > 0 ? (
            notifications.map((notification) => {
              const content = getNotificationContent(notification);
              return (
                <Link
                  to={content.link}
                  className={`notification-item ${
                    !notification.read ? "unread" : ""
                  }`}
                  key={notification.id}
                  onClick={onClose}
                >
                  <div className="notification-icon">{content.icon}</div>
                  <img
                    src={
                      notification.fromUserProfilePic
                        ? `/upload/${notification.fromUserProfilePic}`
                        : "/default-avatar.png"
                    }
                    alt=""
                    className="avatar"
                  />
                  <div className="notification-info">
                    <p>
                      <strong>{notification.fromUserName}</strong> {content.text}
                    </p>
                    <span className="time">
                      {moment(notification.createdAt).fromNow()}
                    </span>
                  </div>
                  {notification.postImg && (
                    <img
                      src={`/upload/${notification.postImg}`}
                      alt=""
                      className="post-img"
                    />
                  )}
                </Link>
              );
            })
          ) : (
            <div className="no-notifications">暂无通知</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;

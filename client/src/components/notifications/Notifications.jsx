import "./notifications.scss";
import { useState } from "react";
import { makeRequest } from "../../axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import CheckIcon from "@mui/icons-material/Check";
import DeleteIcon from "@mui/icons-material/Delete";
import FavoriteIcon from "@mui/icons-material/Favorite";
import CommentIcon from "@mui/icons-material/Comment";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import EmailIcon from "@mui/icons-material/Email";
import moment from "moment";

const Notifications = ({ onClose }) => {
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery(
    ["notifications"],
    () => makeRequest.get("/notifications").then((res) => res.data)
  );

  const markReadMutation = useMutation(
    (id) => makeRequest.put(`/notifications/read/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["notifications"]);
        queryClient.invalidateQueries(["unreadNotifications"]);
      },
    }
  );

  const deleteMutation = useMutation(
    (id) => makeRequest.delete(`/notifications/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["notifications"]);
      },
    }
  );

  const getIcon = (type) => {
    switch (type) {
      case "like":
        return <FavoriteIcon style={{ color: "#ff4757" }} />;
      case "comment":
        return <CommentIcon style={{ color: "#5271ff" }} />;
      case "follow":
        return <PersonAddIcon style={{ color: "#2ed573" }} />;
      case "message":
        return <EmailIcon style={{ color: "#ffa502" }} />;
      default:
        return null;
    }
  };

  const getText = (notif) => {
    switch (notif.type) {
      case "like":
        return "赞了你的帖子";
      case "comment":
        return `评论了你的帖子: "${notif.content}"`;
      case "follow":
        return "开始关注你";
      case "message":
        return `发来消息: "${notif.content}"`;
      default:
        return "";
    }
  };

  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  return (
    <div className="notifications">
      <div className="header">
        <h3>通知</h3>
        {unreadCount > 0 && (
          <button
            className="markAllRead"
            onClick={() => markReadMutation.mutate("all")}
          >
            <CheckIcon /> 全部已读
          </button>
        )}
      </div>

      <div className="notificationList">
        {isLoading ? (
          <div className="loading">加载中...</div>
        ) : notifications?.length === 0 ? (
          <div className="empty">暂无通知</div>
        ) : (
          notifications?.map((notif) => (
            <div
              key={notif.id}
              className={`notification ${!notif.isRead ? "unread" : ""}`}
            >
              <Link
                to={
                  notif.type === "message"
                    ? `/messages`
                    : notif.postId
                    ? `/profile/${notif.senderId}`
                    : `/profile/${notif.senderId}`
                }
                className="content"
                onClick={() => {
                  if (!notif.isRead) markReadMutation.mutate(notif.id);
                  onClose();
                }}
              >
                <div className="icon">{getIcon(notif.type)}</div>
                <img
                  src={
                    notif.senderProfilePic
                      ? "/upload/" + notif.senderProfilePic
                      : "/upload/default.png"
                  }
                  alt=""
                />
                <div className="info">
                  <p>
                    <strong>{notif.senderName}</strong> {getText(notif)}
                  </p>
                  <span className="time">{moment(notif.createdAt).fromNow()}</span>
                </div>
                {notif.postImg && (
                  <img
                    src={"/upload/" + notif.postImg}
                    alt=""
                    className="postImg"
                  />
                )}
              </Link>
              <button
                className="deleteBtn"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMutation.mutate(notif.id);
                }}
              >
                <DeleteIcon />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;

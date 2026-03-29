import "./rightBar.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";

const RightBar = () => {
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const { isLoading: suggestionsLoading, data: suggestions } = useQuery(
    ["suggestions"],
    () => makeRequest.get("/users/suggestions").then((res) => res.data)
  );

  const { isLoading: savedLoading, data: savedPosts } = useQuery(
    ["savedPosts"],
    () => makeRequest.get("/saves").then((res) => res.data)
  );

  const followMutation = useMutation(
    (userId) => makeRequest.post("/relationships", { userId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["suggestions"]);
        queryClient.invalidateQueries(["relationship"]);
      },
    }
  );

  const dismissMutation = useMutation(
    (userId) => {
      return makeRequest.post("/relationships", { userId, dismiss: true });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["suggestions"]);
      },
    }
  );

  const handleFollow = (userId) => {
    followMutation.mutate(userId);
  };

  const handleDismiss = (userId) => {
    dismissMutation.mutate(userId);
  };

  return (
    <div className="rightBar">
      <div className="container">
        <div className="item">
          <span>推荐用户</span>
          {suggestionsLoading ? (
            <div className="loading">加载中...</div>
          ) : suggestions?.length > 0 ? (
            suggestions.map((user) => (
              <div className="user" key={user.id}>
                <Link
                  to={`/profile/${user.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div className="userInfo">
                    <img
                      src={
                        user.profilePic
                          ? `/upload/${user.profilePic}`
                          : "/default-avatar.png"
                      }
                      alt=""
                    />
                    <div className="user-details">
                      <span className="name">{user.name}</span>
                      {user.city && <span className="city">{user.city}</span>}
                    </div>
                  </div>
                </Link>
                <div className="buttons">
                  <button onClick={() => handleFollow(user.id)}>关注</button>
                  <button onClick={() => handleDismiss(user.id)}>忽略</button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-suggestions">暂无推荐</div>
          )}
        </div>

        <div className="item">
          <span>收藏的帖子</span>
          {savedLoading ? (
            <div className="loading">加载中...</div>
          ) : savedPosts?.length > 0 ? (
            savedPosts.slice(0, 3).map((post) => (
              <Link
                to={`/profile/${post.userId}`}
                key={post.id}
                className="saved-post"
              >
                <div className="post-preview">
                  {post.img && (
                    <img src={`/upload/${post.img}`} alt="" className="post-img" />
                  )}
                  <div className="post-info">
                    <p>{post.desc}</p>
                    <span className="author">by {post.name}</span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="no-saved">暂无收藏</div>
          )}
        </div>

        <div className="item">
          <span>在线好友</span>
          <div className="user">
            <div className="userInfo">
              <img
                src="https://images.pexels.com/photos/4881619/pexels-photo-4881619.jpeg?auto=compress&cs=tinysrgb&w=1600"
                alt=""
              />
              <div className="online" />
              <span>在线用户</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightBar;

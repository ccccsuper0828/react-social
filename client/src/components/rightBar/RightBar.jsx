import "./rightBar.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { Link } from "react-router-dom";
import { useState } from "react";

const RightBar = () => {
  const queryClient = useQueryClient();
  const [dismissedUsers, setDismissedUsers] = useState([]);

  const { data: recommendedUsers, isLoading: recLoading } = useQuery(
    ["recommendedUsers"],
    () => makeRequest.get("/recommendations/users").then((res) => res.data)
  );

  const { data: trendingPosts, isLoading: trendLoading } = useQuery(
    ["trendingPosts"],
    () => makeRequest.get("/recommendations/trending").then((res) => res.data)
  );

  const followMutation = useMutation(
    (userId) => makeRequest.post("/relationships", { userId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recommendedUsers"]);
        queryClient.invalidateQueries(["posts"]);
      },
    }
  );

  const handleDismiss = (userId) => {
    setDismissedUsers([...dismissedUsers, userId]);
  };

  const filteredUsers = recommendedUsers?.filter(
    (user) => !dismissedUsers.includes(user.id)
  );

  return (
    <div className="rightBar">
      <div className="container">
        <div className="item">
          <span>推荐关注</span>
          {recLoading ? (
            <div className="loading">加载中...</div>
          ) : filteredUsers?.length === 0 ? (
            <div className="empty">暂无推荐</div>
          ) : (
            filteredUsers?.map((user) => (
              <div className="user" key={user.id}>
                <div className="userInfo">
                  <img
                    src={
                      user.profilePic
                        ? "/upload/" + user.profilePic
                        : "/upload/default.png"
                    }
                    alt=""
                  />
                  <div className="details">
                    <Link to={`/profile/${user.id}`}>
                      <span>{user.name}</span>
                    </Link>
                    {user.mutualConnections > 0 && (
                      <p>{user.mutualConnections} 位共同关注</p>
                    )}
                  </div>
                </div>
                <div className="buttons">
                  <button onClick={() => followMutation.mutate(user.id)}>
                    关注
                  </button>
                  <button onClick={() => handleDismiss(user.id)}>忽略</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="item">
          <span>热门帖子</span>
          {trendLoading ? (
            <div className="loading">加载中...</div>
          ) : trendingPosts?.length === 0 ? (
            <div className="empty">暂无热门帖子</div>
          ) : (
            trendingPosts?.slice(0, 3).map((post) => (
              <div className="user" key={post.id}>
                <div className="userInfo">
                  <img
                    src={
                      post.profilePic
                        ? "/upload/" + post.profilePic
                        : "/upload/default.png"
                    }
                    alt=""
                  />
                  <p>
                    <Link to={`/profile/${post.userId}`}>
                      <span>{post.name}</span>
                    </Link>{" "}
                    发布了新内容
                  </p>
                </div>
                <span>{post.likeCount + post.commentCount} 互动</span>
              </div>
            ))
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
              <span>Test User</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightBar;

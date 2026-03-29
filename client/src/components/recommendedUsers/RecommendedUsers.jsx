import "./recommendedUsers.scss";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Link } from "react-router-dom";

const RecommendedUsers = () => {
  const { isLoading, error, data } = useQuery(["recommendedUsers"], () =>
    makeRequest.get("/users/recommended").then((res) => {
      return res.data;
    })
  );

  return (
    <div className="recommended-users">
      <h4>推荐关注</h4>
      {error ? (
        <p className="error">加载失败</p>
      ) : isLoading ? (
        <p className="loading">加载中...</p>
      ) : !data || data.length === 0 ? (
        <p className="empty">暂无推荐</p>
      ) : (
        <div className="user-list">
          {data.slice(0, 5).map((user) => (
            <div key={user.id} className="user-item">
              <Link to={`/profile/${user.id}`} className="user-info">
                <img src={"/upload/" + user.profilePic} alt="" />
                <div className="user-details">
                  <span className="username">{user.username}</span>
                  <span className="name">{user.name}</span>
                </div>
              </Link>
              <button className="follow-btn">
                <PersonAddIcon />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendedUsers;
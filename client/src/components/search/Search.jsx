import { useState, useEffect } from "react";
import "./search.scss";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";

const Search = ({ onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("users");

  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = useQuery(
    ["searchUsers"],
    () =>
      searchTerm.length > 0
        ? makeRequest.get("/users/search?q=" + searchTerm).then((res) => res.data)
        : Promise.resolve([]),
    { enabled: false }
  );

  const { data: posts, isLoading: postsLoading, refetch: refetchPosts } = useQuery(
    ["searchPosts"],
    () =>
      searchTerm.length > 0
        ? makeRequest.get("/posts/search?q=" + searchTerm).then((res) => res.data)
        : Promise.resolve([]),
    { enabled: false }
  );

  useEffect(() => {
    if (searchTerm.length > 0) {
      const timer = setTimeout(() => {
        if (activeTab === "users") {
          refetchUsers();
        } else {
          refetchPosts();
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [searchTerm, activeTab, refetchUsers, refetchPosts]);

  return (<div className="search-overlay">
      <div className="search-modal">
        <div className="search-header">
          <h2>搜索</h2>
          <CloseIcon className="close-btn" onClick={onClose}/>
        </div>
        <div className="search-input-container">
          <SearchOutlinedIcon className="search-icon" />
          <input
            type="text"
            placeholder="搜索用户或帖子..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
        </div>
        <div className="search-tabs">
          <button
            className={activeTab === "users" ? "active" : ""}
            onClick={() => setActiveTab("users")}
          >
            用户
          </button>
          <button
            className={activeTab === "posts" ? "active" : ""}
            onClick={() => setActiveTab("posts")}
          >
            帖子
          </button>
        </div>
        <div className="search-results">
          {searchTerm.length === 0 ? (<div className="empty-state">
              <p>输入关键词开始搜索</p>
            </div>) : usersLoading || postsLoading ? (<div className="loading">搜索中...</div>) : activeTab === "users" ? users?.length === 0 ? (<div className="empty-state">
                <p>未找到用户</p>
              </div>) : (<div className="user-results">
                {users?.map((user) => (<Link
                    to={`/profile/${user.id}`}
                    key={user.id}
                    onClick={onClose}
                  >
                    <div className="user-item">
                      <img src={"/upload/" + user.profilePic} alt="" />
                      <div className="user-info">
                      <span className="name">{user.name}</span>
                      <span className="username">@{user.username}</span>
                      </div>
                    </div>
                  </Link>))}
              </div>) : posts?.length === 0 ? (<div className="empty-state">
                <p>未找到帖子</p>
              </div>) : (<div className="post-results">
                {posts?.map((post) => (<Link
                    to={`/profile/${post.userId}`}
                    key={post.id}
                    onClick={onClose}
                  >
                    <div className="post-item">
                      {post.img && (<img src={"/upload/" + post.img} alt="" />)}
                      <div className="post-content">
                        <span className="post-author">{post.name}</span>
                        <p className="post-desc">{post.desc}</p>
                      </div>
                    </div>
                  </Link>))}
              </div>)}
        </div>
      </div>
    </div>);
};

export default Search;

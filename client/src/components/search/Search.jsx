import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import CloseIcon from "@mui/icons-material/Close";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import "./search.scss";

const Search = ({ onClose }) => {
  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const { isLoading, error, data, refetch } = useQuery(
    ["search", query],
    () => makeRequest.get(`/search?q=${encodeURIComponent(query)}`).then((res) => res.data),
    { enabled: false }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setHasSearched(true);
      refetch();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch(e);
    }
  };

  return (
    <div className="search-modal">
      <div className="search-container">
        <div className="search-header">
          <h2>搜索</h2>
          <CloseIcon onClick={onClose} className="close-icon" />
        </div>
        
        <div className="search-input-wrapper">
          <SearchOutlinedIcon />
          <input
            type="text"
            placeholder="搜索用户或帖子..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            autoFocus
          />
          <button onClick={handleSearch}>搜索</button>
        </div>

        <div className="search-results">
          {isLoading && <div className="loading">搜索中...</div>}
          {error && <div className="error">搜索出错，请重试</div>}
          
          {hasSearched && data && (
            <>
              <div className="result-section">
                <h3>
                  <PersonOutlinedIcon />
                  用户 ({data.users?.length || 0})
                </h3>
                <div className="users-list">
                  {data.users?.length > 0 ? (
                    data.users.map((user) => (
                      <Link
                        to={`/profile/${user.id}`}
                        className="user-item"
                        key={user.id}
                        onClick={onClose}
                      >
                        <img
                          src={user.profilePic ? `/upload/${user.profilePic}` : "/default-avatar.png"}
                          alt=""
                        />
                        <div className="user-info">
                          <span className="name">{user.name}</span>
                          <span className="username">@{user.username}</span>
                          {user.city && <span className="city">{user.city}</span>}
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="no-results">未找到相关用户</div>
                  )}
                </div>
              </div>

              <div className="result-section">
                <h3>
                  <ArticleOutlinedIcon />
                  帖子 ({data.posts?.length || 0})
                </h3>
                <div className="posts-list">
                  {data.posts?.length > 0 ? (
                    data.posts.map((post) => (
                      <Link
                        to={`/profile/${post.userId}`}
                        className="post-item"
                        key={post.id}
                        onClick={onClose}
                      >
                        <div className="post-content">
                          <div className="post-header">
                            <img
                              src={post.profilePic ? `/upload/${post.profilePic}` : "/default-avatar.png"}
                              alt=""
                            />
                            <span className="author">{post.name}</span>
                          </div>
                          <p className="post-desc">{post.desc}</p>
                          {post.img && (
                            <img
                              src={`/upload/${post.img}`}
                              alt=""
                              className="post-image"
                            />
                          )}
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="no-results">未找到相关帖子</div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Search;

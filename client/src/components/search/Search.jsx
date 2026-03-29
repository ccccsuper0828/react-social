import "./search.scss";
import { useState, useEffect, useRef } from "react";
import { makeRequest } from "../../axios";
import { Link } from "react-router-dom";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import CloseIcon from "@mui/icons-material/Close";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ArticleIcon from "@mui/icons-material/Article";

const Search = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ users: [], posts: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        performSearch();
      } else {
        setResults({ users: [], posts: [] });
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const res = await makeRequest.get(`/search/all?q=${encodeURIComponent(query)}`);
      setResults(res.data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  const clearSearch = () => {
    setQuery("");
    setResults({ users: [], posts: [] });
  };

  const hasResults = results.users.length > 0 || results.posts.length > 0;

  return (
    <div className="search" ref={searchRef}>
      <div className="searchInput">
        <SearchOutlinedIcon />
        <input
          type="text"
          placeholder="搜索用户或帖子..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
        />
        {query && (
          <CloseIcon className="clearIcon" onClick={clearSearch} />
        )}
      </div>
      
      {isOpen && (
        <div className="searchResults">
          {loading ? (
            <div className="loading">搜索中...</div>
          ) : !hasResults && query ? (
            <div className="noResults">未找到相关结果</div>
          ) : hasResults ? (
            <>
              {results.users.length > 0 && (
                <div className="resultSection">
                  <h4><PersonOutlineIcon /> 用户</h4>
                  {results.users.map((user) => (
                    <Link
                      to={`/profile/${user.id}`}
                      key={user.id}
                      className="resultItem"
                      onClick={() => setIsOpen(false)}
                    >
                      <img
                        src={user.profilePic ? "/upload/" + user.profilePic : "/upload/default.png"}
                        alt=""
                      />
                      <div className="userInfo">
                        <span className="name">{user.name}</span>
                        <span className="username">@{user.username}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              
              {results.posts.length > 0 && (
                <div className="resultSection">
                  <h4><ArticleIcon /> 帖子</h4>
                  {results.posts.map((post) => (
                    <Link
                      to={`/profile/${post.userId}`}
                      key={post.id}
                      className="resultItem post"
                      onClick={() => setIsOpen(false)}
                    >
                      <img
                        src={post.profilePic ? "/upload/" + post.profilePic : "/upload/default.png"}
                        alt=""
                      />
                      <div className="postInfo">
                        <span className="name">{post.name}</span>
                        <p className="desc">{post.desc}</p>
                      </div>
                      {post.img && (
                        <img
                          src={"/upload/" + post.img}
                          alt=""
                          className="postImg"
                        />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default Search;

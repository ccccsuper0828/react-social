import "./profile.scss";
import FacebookTwoToneIcon from "@mui/icons-material/FacebookTwoTone";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import PinterestIcon from "@mui/icons-material/Pinterest";
import TwitterIcon from "@mui/icons-material/Twitter";
import PlaceIcon from "@mui/icons-material/Place";
import LanguageIcon from "@mui/icons-material/Language";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import BookmarkOutlinedIcon from "@mui/icons-material/BookmarkOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import Posts from "../../components/posts/Posts";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useLocation, Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";
import Update from "../../components/update/Update";
import { useState } from "react";
import moment from "moment";

const Profile = () => {
  const [openUpdate, setOpenUpdate] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const { currentUser } = useContext(AuthContext);

  const userId = parseInt(useLocation().pathname.split("/")[2]);

  const { isLoading, error, data } = useQuery(["user"], () =>
    makeRequest.get("/users/find/" + userId).then((res) => {
      return res.data;
    })
  );

  const { isLoading: rIsLoading, data: relationshipData } = useQuery(
    ["relationship"],
    () =>
      makeRequest.get("/relationships?followedUserId=" + userId).then((res) => {
        return res.data;
      })
  );

  const { data: savedPosts } = useQuery(
    ["savedPosts", userId],
    () => makeRequest.get(`/saves?userId=${userId}`).then((res) => res.data),
    { enabled: activeTab === "saved" && userId === currentUser.id }
  );

  const queryClient = useQueryClient();

  const mutation = useMutation(
    (following) => {
      if (following)
        return makeRequest.delete("/relationships?userId=" + userId);
      return makeRequest.post("/relationships", { userId });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["relationship"]);
      },
    }
  );

  const handleFollow = () => {
    mutation.mutate(relationshipData.includes(currentUser.id));
  };

  return (
    <div className="profile">
      {isLoading ? (
        "加载中..."
      ) : (
        <>
          <div className="images">
            <img src={"/upload/" + data.coverPic} alt="" className="cover" />
            <img src={"/upload/" + data.profilePic} alt="" className="profilePic" />
          </div>
          <div className="profileContainer">
            <div className="uInfo">
              <div className="left">
                <a href="http://facebook.com">
                  <FacebookTwoToneIcon fontSize="large" />
                </a>
                <a href="http://facebook.com">
                  <InstagramIcon fontSize="large" />
                </a>
                <a href="http://facebook.com">
                  <TwitterIcon fontSize="large" />
                </a>
                <a href="http://facebook.com">
                  <LinkedInIcon fontSize="large" />
                </a>
                <a href="http://facebook.com">
                  <PinterestIcon fontSize="large" />
                </a>
              </div>
              <div className="center">
                <span>{data.name}</span>
                <div className="info">
                  <div className="item">
                    <PlaceIcon />
                    <span>{data.city}</span>
                  </div>
                  <div className="item">
                    <LanguageIcon />
                    <span>{data.website}</span>
                  </div>
                </div>
                {rIsLoading ? (
                  "加载中..."
                ) : userId === currentUser.id ? (
                  <button onClick={() => setOpenUpdate(true)}>编辑资料</button>
                ) : (
                  <button onClick={handleFollow}>
                    {relationshipData.includes(currentUser.id)
                      ? "已关注"
                      : "关注"}
                  </button>
                )}
              </div>
              <div className="right">
                <EmailOutlinedIcon />
                <MoreVertIcon />
              </div>
            </div>

            <div className="profile-tabs">
              <button
                className={activeTab === "posts" ? "active" : ""}
                onClick={() => setActiveTab("posts")}
              >
                <ArticleOutlinedIcon />
                帖子
              </button>
              {userId === currentUser.id && (
                <button
                  className={activeTab === "saved" ? "active" : ""}
                  onClick={() => setActiveTab("saved")}
                >
                  <BookmarkOutlinedIcon />
                  收藏
                </button>
              )}
            </div>

            {activeTab === "posts" ? (
              <Posts userId={userId} />
            ) : (
              <div className="saved-posts">
                {savedPosts?.length > 0 ? (
                  savedPosts.map((post) => (
                    <Link
                      to={`/profile/${post.userId}`}
                      className="saved-post-item"
                      key={post.id}
                    >
                      <div className="post-content">
                        <div className="post-header">
                          <img
                            src={
                              post.profilePic
                                ? `/upload/${post.profilePic}`
                                : "/default-avatar.png"
                            }
                            alt=""
                          />
                          <span className="author">{post.name}</span>
                          <span className="time">
                            {moment(post.savedAt).fromNow()}
                          </span>
                        </div>
                        <p>{post.desc}</p>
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
                  <div className="no-saved">暂无收藏的帖子</div>
                )}
              </div>
            )}
          </div>
        </>
      )}
      {openUpdate && <Update setOpenUpdate={setOpenUpdate} user={data} />}
    </div>
  );
};

export default Profile;

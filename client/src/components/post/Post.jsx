import "./post.scss";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import FavoriteOutlinedIcon from "@mui/icons-material/FavoriteOutlined";
import TextsmsOutlinedIcon from "@mui/icons-material/TextsmsOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import BookmarkOutlinedIcon from "@mui/icons-material/BookmarkOutlined";
import { Link } from "react-router-dom";
import Comments from "../comments/Comments";
import { useState } from "react";
import moment from "moment";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { useContext } from "react";
import { AuthContext } from "../../context/authContext";
import ImagePreview from "../imagePreview/ImagePreview";

const Post = ({ post }) => {
  const [commentOpen, setCommentOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);

  const { currentUser } = useContext(AuthContext);

  const { isLoading, error, data } = useQuery(["likes", post.id], () =>
    makeRequest.get("/likes?postId=" + post.id).then((res) => {
      return res.data;
    })
  );

  const { data: isSaved } = useQuery(
    ["saved", post.id],
    () =>
      makeRequest.get(`/saves/check?postId=${post.id}`).then((res) => res.data),
    { enabled: !!post.id }
  );

  const queryClient = useQueryClient();

  const mutation = useMutation(
    (liked) => {
      if (liked) return makeRequest.delete("/likes?postId=" + post.id);
      return makeRequest.post("/likes", { postId: post.id });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["likes"]);
      },
    }
  );

  const deleteMutation = useMutation(
    (postId) => {
      return makeRequest.delete("/posts/" + postId);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["posts"]);
      },
    }
  );

  const saveMutation = useMutation(
    () => makeRequest.post("/saves", { postId: post.id }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["saved", post.id]);
        queryClient.invalidateQueries(["savedPosts"]);
      },
    }
  );

  const handleLike = () => {
    mutation.mutate(data.includes(currentUser.id));
  };

  const handleDelete = () => {
    deleteMutation.mutate(post.id);
  };

  const handleSave = () => {
    saveMutation.mutate();
  };

  const handleImageClick = () => {
    if (post.img) {
      setShowImagePreview(true);
    }
  };

  return (
    <>
      <div className="post">
        <div className="container">
          <div className="user">
            <div className="userInfo">
              <img src={"/upload/" + post.profilePic} alt="" />
              <div className="details">
                <Link
                  to={`/profile/${post.userId}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <span className="name">{post.name}</span>
                </Link>
                <span className="date">{moment(post.createdAt).fromNow()}</span>
              </div>
            </div>
            <MoreHorizIcon onClick={() => setMenuOpen(!menuOpen)} />
            {menuOpen && post.userId === currentUser.id && (
              <button onClick={handleDelete}>删除</button>
            )}
          </div>
          <div className="content">
            <p>{post.desc}</p>
            {post.img && (
              <img
                src={"/upload/" + post.img}
                alt=""
                onClick={handleImageClick}
                className="clickable-image"
              />
            )}
          </div>
          <div className="info">
            <div className="item">
              {isLoading ? (
                "加载中"
              ) : data.includes(currentUser.id) ? (
                <FavoriteOutlinedIcon
                  style={{ color: "red" }}
                  onClick={handleLike}
                />
              ) : (
                <FavoriteBorderOutlinedIcon onClick={handleLike} />
              )}
              {data?.length} 赞
            </div>
            <div className="item" onClick={() => setCommentOpen(!commentOpen)}>
              <TextsmsOutlinedIcon />
              评论
            </div>
            <div className="item" onClick={handleSave}>
              {isSaved ? (
                <BookmarkOutlinedIcon style={{ color: "#5271ff" }} />
              ) : (
                <BookmarkBorderOutlinedIcon />
              )}
              收藏
            </div>
            <div className="item">
              <ShareOutlinedIcon />
              分享
            </div>
          </div>
          {commentOpen && <Comments postId={post.id} />}
        </div>
      </div>

      {showImagePreview && post.img && (
        <ImagePreview
          images={[post.img]}
          initialIndex={0}
          onClose={() => setShowImagePreview(false)}
        />
      )}
    </>
  );
};

export default Post;

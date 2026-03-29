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
  const [previewOpen, setPreviewOpen] = useState(false);

  const { currentUser } = useContext(AuthContext);

  const { isLoading: likesLoading, data: likes } = useQuery(
    ["likes", post.id],
    () => makeRequest.get("/likes?postId=" + post.id).then((res) => res.data)
  );

  const { data: isFavorited } = useQuery(
    ["favorites", post.id],
    () => makeRequest.get("/favorites/check?postId=" + post.id).then((res) => res.data),
    {
      // Default to false if user is not logged in or there's an error
      retry: false,
      onError: (err) => {
        console.log("Favorite check failed (user might not be logged in):", err.message);
      },
    }
  );

  const queryClient = useQueryClient();

  const likeMutation = useMutation(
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

  const favoriteMutation = useMutation(
    (favorited) => {
      if (favorited) return makeRequest.delete("/favorites/" + post.id);
      return makeRequest.post("/favorites", { postId: post.id });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["favorites", post.id]);
        queryClient.invalidateQueries(["favorites"]);
      },
    }
  );

  const deleteMutation = useMutation(
    (postId) => makeRequest.delete("/posts/" + postId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["posts"]);
      },
    }
  );

  const handleLike = () => {
    if (!currentUser) {
      alert("请先登录后再点赞");
      return;
    }
    likeMutation.mutate(likes?.includes(currentUser.id));
  };

  const handleFavorite = () => {
    if (!currentUser) {
      alert("请先登录后再收藏");
      return;
    }
    favoriteMutation.mutate(isFavorited);
  };

  const handleDelete = () => {
    deleteMutation.mutate(post.id);
  };

  const handleImageClick = () => {
    if (post.img) {
      setPreviewOpen(true);
    }
  };

  return (
    <div className="post">
      <div className="container">
        <div className="user">
          <div className="userInfo">
            <img src={"/upload/"+post.profilePic} alt="" />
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
            <button onClick={handleDelete}>delete</button>
          )}
        </div>
        <div className="content">
          <p>{post.desc}</p>
          {post.img && (
            <img
              src={"/upload/" + post.img}
              alt=""
              onClick={handleImageClick}
              className="post-image"
            />
          )}
        </div>
        <div className="info">
          <div className="item">
            {likesLoading ? (
              "loading"
            ) : likes?.includes(currentUser.id) ? (
              <FavoriteOutlinedIcon
                style={{ color: "red" }}
                onClick={handleLike}
              />
            ) : (
              <FavoriteBorderOutlinedIcon onClick={handleLike} />
            )}
            {likes?.length} Likes
          </div>
          <div className="item" onClick={() => setCommentOpen(!commentOpen)}>
            <TextsmsOutlinedIcon />
            See Comments
          </div>
          <div className="item">
            <ShareOutlinedIcon />
            Share
          </div>
          <div className="item right">
            {isFavorited === true ? (
              <BookmarkOutlinedIcon
                style={{ color: "#1877f2" }}
                onClick={handleFavorite}
              />
            ) : (
              <BookmarkBorderOutlinedIcon onClick={handleFavorite} />
            )}
          </div>
        </div>
        {commentOpen && <Comments postId={post.id} />}
      </div>
      {previewOpen && post.img && (
        <ImagePreview
          images={[post.img]}
          initialIndex={0}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
};

export default Post;

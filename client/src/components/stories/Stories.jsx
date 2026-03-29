import { useContext, useState } from "react";
import "./stories.scss";
import { AuthContext } from "../../context/authContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";

const Stories = () => {
  const { currentUser } = useContext(AuthContext);
  const [showUpload, setShowUpload] = useState(false);
  const [file, setFile] = useState(null);

  const queryClient = useQueryClient();

  const { isLoading, error, data } = useQuery(["stories"], () =>
    makeRequest.get("/stories").then((res) => {
      return res.data;
    })
  );

  const uploadMutation = useMutation(
    (formData) => makeRequest.post("/upload", formData),
    {
      onSuccess: (data) => {
        storyMutation.mutate({ img: data });
      },
    }
  );

  const storyMutation = useMutation(
    (story) => makeRequest.post("/stories", story),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["stories"]);
        setFile(null);
        setShowUpload(false);
      },
    }
  );

  const deleteMutation = useMutation(
    (storyId) => makeRequest.delete(`/stories/${storyId}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["stories"]);
      },
    }
  );

  const handleUpload = async () => {
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      uploadMutation.mutate(formData);
    }
  };

  const handleDelete = (e, storyId) => {
    e.stopPropagation();
    deleteMutation.mutate(storyId);
  };

  const groupedStories = data?.reduce((acc, story) => {
    const existingUser = acc.find((item) => item.userId === story.userId);
    if (existingUser) {
      existingUser.stories.push(story);
    } else {
      acc.push({
        userId: story.userId,
        name: story.name,
        profilePic: story.userId === currentUser.id ? currentUser.profilePic : null,
        stories: [story],
      });
    }
    return acc;
  }, []);

  return (
    <div className="stories">
      <div className="story" onClick={() => setShowUpload(true)}>
        <img src={"/upload/" + currentUser.profilePic} alt="" />
        <span>{currentUser.name}</span>
        <button>
          <AddIcon />
        </button>
      </div>

      {error
        ? "加载失败"
        : isLoading
        ? "加载中..."
        : groupedStories?.map((userStories, index) => (
            <div className="story" key={index}>
              <img src={"/upload/" + userStories.stories[0].img} alt="" />
              <span>{userStories.name}</span>
              {userStories.userId === currentUser.id && (
                <button
                  className="delete-btn"
                  onClick={(e) => handleDelete(e, userStories.stories[0].id)}
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          ))}

      {showUpload && (
        <div className="upload-modal" onClick={() => setShowUpload(false)}>
          <div className="upload-container" onClick={(e) => e.stopPropagation()}>
            <h3>创建故事</h3>
            <CloseIcon
              className="close-icon"
              onClick={() => setShowUpload(false)}
            />
            <div className="upload-content">
              {file ? (
                <img src={URL.createObjectURL(file)} alt="" />
              ) : (
                <label htmlFor="story-file">
                  <div className="upload-placeholder">
                    <AddIcon />
                    <span>选择图片</span>
                  </div>
                  <input
                    type="file"
                    id="story-file"
                    style={{ display: "none" }}
                    onChange={(e) => setFile(e.target.files[0])}
                    accept="image/*"
                  />
                </label>
              )}
            </div>
            {file && (
              <button onClick={handleUpload} disabled={uploadMutation.isLoading}>
                {uploadMutation.isLoading ? "上传中..." : "发布故事"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Stories;

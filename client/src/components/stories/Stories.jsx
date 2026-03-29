import { useContext, useState, useRef } from "react";
import "./stories.scss";
import { AuthContext } from "../../context/authContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";

const Stories = () => {
  const { currentUser } = useContext(AuthContext);
  const [createStoryOpen, setCreateStoryOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const { isLoading, error, data } = useQuery(["stories"], () =>
    makeRequest.get("/stories").then((res) => {
      return res.data;
    })
  );

  const mutation = useMutation(
    (newStory) => makeRequest.post("/stories", newStory),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["stories"]);
        setCreateStoryOpen(false);
        setSelectedImage(null);
        setPreview(null);
      },
    }
  );

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateStory = async () => {
    if (!selectedImage) return;

    try {
      const formData = new FormData();
      formData.append("file", selectedImage);
      const uploadRes = await axios.post("http://localhost:8800/api/upload", formData);
      const fileName = uploadRes.data;

      mutation.mutate({ img: fileName });
    } catch (err) {
      console.log("Error uploading story:", err);
    }
  };

  return (<div className="stories">
    <div className="story create-story" onClick={() => setCreateStoryOpen(true)}>
      <img src={"/upload/" + currentUser.profilePic} alt="" />
      <div className="add-icon">
        <AddIcon />
      </div>
      <span>创建故事</span>
    </div>
    {error
      ? "Something went wrong"
      : isLoading
      ? "loading"
      : data.map((story) => (<div className="story" key={story.id}>
          <img src={"/upload/" + story.img} alt="" />
          <span>{story.name}</span>
        </div>))}

    {createStoryOpen && (<div className="story-modal-overlay" onClick={() => setCreateStoryOpen(false)}>
        <div className="story-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>创建故事</h3>
            <CloseIcon className="close-btn" onClick={() => setCreateStoryOpen(false)} />
          </div>
          <div className="modal-content">
            {preview ? (<div className="preview-container">
                <img src={preview} alt="preview" className="image-preview" />
              </div>) : (<div
                  className="upload-area"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <AddIcon className="upload-icon" />
                  <p>点击选择图片</p>
                  <p className="hint">故事将在24小时后自动过期</p>
                </div>)}
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={handleImageSelect}
            />
          </div>
          <div className="modal-footer">
            {preview && (<button
                className="cancel-btn"
                onClick={() => {
                  setSelectedImage(null);
                  setPreview(null);
                }}
              >
                重新选择
              </button>)}
            <button
              className="create-btn"
              onClick={handleCreateStory}
              disabled={!selectedImage || mutation.isLoading}
            >
              {mutation.isLoading ? "发布中..." : "发布故事"}
            </button>
          </div>
        </div>
      </div>)}
  </div>);
};

export default Stories;

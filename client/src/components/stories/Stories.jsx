import { useContext, useState } from "react";
import "./stories.scss";
import { AuthContext } from "../../context/authContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import ImagePreview from "../imagePreview/ImagePreview";

const Stories = () => {
  const { currentUser } = useContext(AuthContext);
  const [selectedStory, setSelectedStory] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  const { isLoading, error, data } = useQuery(["stories"], () =>
    makeRequest.get("/stories").then((res) => {
      return res.data;
    })
  );

  const addStoryMutation = useMutation(
    (newStory) => makeRequest.post("/stories", newStory),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["stories"]);
        setIsUploading(false);
      },
      onError: () => {
        setIsUploading(false);
      },
    }
  );

  const upload = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await makeRequest.post("/upload", formData);
      return res.data;
    } catch (err) {
      console.log(err);
      return null;
    }
  };

  const handleAddStory = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const imgUrl = await upload(file);
    if (imgUrl) {
      addStoryMutation.mutate({ img: imgUrl });
    } else {
      setIsUploading(false);
    }
  };

  // Group stories by user
  const groupedStories = data?.reduce((acc, story) => {
    if (!acc[story.userId]) {
      acc[story.userId] = {
        userId: story.userId,
        name: story.name,
        profilePic: story.profilePic,
        stories: [],
      };
    }
    acc[story.userId].stories.push(story);
    return acc;
  }, {});

  const storyList = groupedStories ? Object.values(groupedStories) : [];

  return (
    <div className="stories">
      <div className="story create">
        <img src={"/upload/" + currentUser.profilePic} alt="" />
        <span>{currentUser.name}</span>
        <label htmlFor="storyUpload">
          {isUploading ? (
            <div className="loading">...</div>
          ) : (
            <button>+</button>
          )}
        </label>
        <input
          type="file"
          id="storyUpload"
          style={{ display: "none" }}
          onChange={handleAddStory}
          accept="image/*"
        />
      </div>

      {error
        ? "加载失败"
        : isLoading
        ? "加载中..."
        : storyList.map((userStory) => (
            <div
              className="story"
              key={userStory.userId}
              onClick={() => setSelectedStory(userStory)}
            >
              <img
                src={
                  userStory.profilePic
                    ? "/upload/" + userStory.profilePic
                    : "/upload/default.png"
                }
                alt=""
              />
              <span>{userStory.name}</span>
            </div>
          ))}

      {selectedStory && (
        <StoryViewer
          stories={selectedStory.stories}
          user={selectedStory}
          onClose={() => setSelectedStory(null)}
        />
      )}
    </div>
  );
};

// Story viewer component
const StoryViewer = ({ stories, user, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const currentStory = stories[currentIndex];

  useEffect(() => {
    const duration = 5000; // 5 seconds per story
    const interval = 50;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex < stories.length - 1) {
            setCurrentIndex(currentIndex + 1);
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, stories.length, onClose]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        if (currentIndex < stories.length - 1) {
          setCurrentIndex(currentIndex + 1);
          setProgress(0);
        }
      }
      if (e.key === "ArrowLeft") {
        if (currentIndex > 0) {
          setCurrentIndex(currentIndex - 1);
          setProgress(0);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [onClose, currentIndex, stories.length]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;

    if (x < width / 2) {
      // Click left side - previous
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
        setProgress(0);
      }
    } else {
      // Click right side - next
      if (currentIndex < stories.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setProgress(0);
      } else {
        onClose();
      }
    }
  };

  return (
    <div className="storyViewer" onClick={handleClick}>
      <div className="overlay" />

      {/* Progress bars */}
      <div className="progressBars">
        {stories.map((_, index) => (
          <div key={index} className="progressBar">
            <div
              className="progress"
              style={{
                width:
                  index < currentIndex
                    ? "100%"
                    : index === currentIndex
                    ? `${progress}%`
                    : "0%",
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="header">
        <img
          src={
            user.profilePic ? "/upload/" + user.profilePic : "/upload/default.png"
          }
          alt=""
        />
        <span>{user.name}</span>
        <button onClick={onClose}>×</button>
      </div>

      {/* Story image */}
      <div className="storyImage">
        <img src={"/upload/" + currentStory.img} alt="" />
      </div>
    </div>
  );
};

import { useEffect } from "react";

export default Stories;

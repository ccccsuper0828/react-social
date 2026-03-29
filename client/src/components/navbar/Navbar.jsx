import { useState } from "react";
import "./navbar.scss";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import Badge from "@mui/material/Badge";
import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import Search from "../search/Search";
import Messenger from "../messenger/Messenger";
import Notifications from "../notifications/Notifications";

const Navbar = () => {
  const { toggle, darkMode } = useContext(DarkModeContext);
  const { currentUser, logout } = useContext(AuthContext);
  const [showSearch, setShowSearch] = useState(false);
  const [showMessenger, setShowMessenger] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const navigate = useNavigate();

  const { data: unreadMessages } = useQuery(
    ["unreadMessages"],
    () => makeRequest.get("/messages/unread/count").then((res) => res.data),
    { refetchInterval: 30000 }
  );

  const { data: unreadNotifications } = useQuery(
    ["unreadNotifications"],
    () => makeRequest.get("/notifications/unread/count").then((res) => res.data),
    { refetchInterval: 30000 }
  );

  const handleClick = async (e) => {
    e.preventDefault();

    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.log("Logout failed with error:" + err);
    }
  };

  return (
    <>
      <div className="navbar">
        <div className="left">
          <Link to="/" style={{ textDecoration: "none" }}>
            <span>Buckety</span>
          </Link>
          <HomeOutlinedIcon />
          {darkMode ? (
            <WbSunnyOutlinedIcon onClick={toggle} />
          ) : (
            <DarkModeOutlinedIcon onClick={toggle} />
          )}
          <GridViewOutlinedIcon />
          <div className="search" onClick={() => setShowSearch(true)}>
            <SearchOutlinedIcon />
            <input type="text" placeholder="搜索..." readOnly />
          </div>
        </div>
        <div className="right">
          <PersonOutlinedIcon />
          <Badge
            badgeContent={unreadMessages?.count || 0}
            color="error"
            max={99}
          >
            <EmailOutlinedIcon
              style={{ cursor: "pointer" }}
              onClick={() => setShowMessenger(true)}
            />
          </Badge>
          <Badge
            badgeContent={unreadNotifications?.count || 0}
            color="error"
            max={99}
          >
            <NotificationsOutlinedIcon
              style={{ cursor: "pointer" }}
              onClick={() => setShowNotifications(true)}
            />
          </Badge>
          <div className="user">
            <img src={"/upload/" + currentUser.profilePic} alt="" />
            <span>{currentUser.name}</span>
          </div>
          <LogoutIcon onClick={handleClick} style={{ cursor: "pointer" }} />
        </div>
      </div>

      {showSearch && <Search onClose={() => setShowSearch(false)} />}
      {showMessenger && <Messenger onClose={() => setShowMessenger(false)} />}
      {showNotifications && (
        <Notifications onClose={() => setShowNotifications(false)} />
      )}
    </>
  );
};

export default Navbar;

import "./navbar.scss";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import Search from "../search/Search";
import Messages from "../messages/Messages";
import Notifications from "../notifications/Notifications";

const Navbar = () => {
  const { toggle, darkMode } = useContext(DarkModeContext);
  const { currentUser, logout } = useContext(AuthContext);
  const [showMessages, setShowMessages] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const navigate = useNavigate();

  const { data: unreadMessages } = useQuery(
    ["unreadMessages"],
    () => makeRequest.get("/messages/unread").then((res) => res.data),
    { refetchInterval: 30000 }
  );

  const { data: unreadNotifications } = useQuery(
    ["unreadNotifications"],
    () => makeRequest.get("/notifications/unread").then((res) => res.data),
    { refetchInterval: 30000 }
  );

  const hanleClick = async (e) => {
    e.preventDefault();

    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.log("Logout failed with error:" + err);
    }
  };

  return (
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
        <Search />
      </div>
      <div className="right">
        <Link to={`/profile/${currentUser.id}`}>
          <PersonOutlinedIcon />
        </Link>
        
        <div className="iconWrapper">
          <EmailOutlinedIcon onClick={() => {
            setShowMessages(!showMessages);
            setShowNotifications(false);
          }} />
          {unreadMessages?.count > 0 && (
            <span className="badge">{unreadMessages.count}</span>
          )}
          {showMessages && (
            <div className="dropdown">
              <Messages onClose={() => setShowMessages(false)} />
            </div>
          )}
        </div>
        
        <div className="iconWrapper">
          <NotificationsOutlinedIcon onClick={() => {
            setShowNotifications(!showNotifications);
            setShowMessages(false);
          }} />
          {unreadNotifications?.count > 0 && (
            <span className="badge">{unreadNotifications.count}</span>
          )}
          {showNotifications && (
            <div className="dropdown">
              <Notifications onClose={() => setShowNotifications(false)} />
            </div>
          )}
        </div>
        
        <div className="user">
          <img src={"/upload/" + currentUser.profilePic} alt="" />
          <span>{currentUser.name}</span>
        </div>
        <LogoutIcon onClick={hanleClick} />
      </div>
    </div>
  );
};

export default Navbar;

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
import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";
import Search from "../search/Search";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";

const Navbar = () => {
  const { toggle, darkMode } = useContext(DarkModeContext);
  const { currentUser, logout } = useContext(AuthContext);
  const [searchOpen, setSearchOpen] = useState(false);

  const navigate = useNavigate();

  const { data: notificationCount } = useQuery(["notificationCount"], () =>
    makeRequest.get("/notifications/unread/count").then((res) => res.data)
  );

  const { data: messageCount } = useQuery(["messageCount"], () =>
    makeRequest.get("/messages/unread/count").then((res) => res.data)
  );

  const handleLogout = async (e) => {
    e.preventDefault();

    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.log("Logout failed with error:" + err);
    }
  };

  return (<div className="navbar">
    <div className="left">
      <Link to="/" style={{ textDecoration: "none" }}>
        <span>Buckety</span>
      </Link>
      <HomeOutlinedIcon onClick={() => navigate("/")} />
      {darkMode ? (<WbSunnyOutlinedIcon onClick={toggle} />) : (<DarkModeOutlinedIcon onClick={toggle} />)}
      <GridViewOutlinedIcon />
      <div className="search" onClick={() => setSearchOpen(true)}>
        <SearchOutlinedIcon />
        <input type="text" placeholder="搜索用户或帖子..." readOnly />
      </div>
    </div>
    <div className="right">
      <PersonOutlinedIcon onClick={() => navigate(`/profile/${currentUser.id}`)} />
      <div className="icon-wrapper">
        <EmailOutlinedIcon onClick={() => navigate("/messages")} />
        {messageCount?.unreadCount > 0 && (<span className="badge">{messageCount.unreadCount}</span>)}
      </div>
      <div className="icon-wrapper">
        <NotificationsOutlinedIcon onClick={() => navigate("/notifications")} />
        {notificationCount?.unreadCount > 0 && (<span className="badge">{notificationCount.unreadCount}</span>)}
      </div>
      <div className="user" onClick={() => navigate(`/profile/${currentUser.id}`)}>
        <img src={"/upload/" + currentUser.profilePic} alt="" />
        <span>{currentUser.name}</span>
      </div>
      <LogoutIcon onClick={handleLogout} />
    </div>
    {searchOpen && <Search onClose={() => setSearchOpen(false)} />}
  </div>);
};

export default Navbar;

/* Ines Taleb 261148681*/
 // Finn Denton - 261134745
import { Link, NavLink } from "react-router-dom";
import "./Header.css";

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/landing" className="site-logo">CampusConnect</Link>
        <nav className="site-nav">
          <NavLink to="/events">Discover</NavLink>
          <NavLink to="/my-events">My Events</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          <NavLink to="/create" className="site-nav-create">Create Event</NavLink>
        </nav>
      </div>
    </header>
  );
}

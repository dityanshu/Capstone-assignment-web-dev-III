import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
  const { user, logout } = useAuth();
  return <><header className="topbar"><Link className="brand" to="/">♥ LifeLink</Link><nav>
    {user ? <><NavLink to="/dashboard">Dashboard</NavLink>{user.role==="hospital"&&<NavLink to="/new-request">New request</NavLink>}{user.role==="donor"&&<NavLink to="/profile">My profile</NavLink>}{user.role==="admin"&&<NavLink to="/admin">Admin</NavLink>}<button className="link-button" onClick={logout}>Logout</button></> : <><NavLink to="/login">Login</NavLink><Link className="nav-cta" to="/register">Join as donor</Link></>}
  </nav></header><Outlet /><footer>LifeLink · Blood Donation Management System · Academic project</footer></>;
}

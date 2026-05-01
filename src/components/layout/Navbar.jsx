import { Bell, Brain, LogOut, Settings, User } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getInitials } from "../../utils/format";
import logo from "../../assets/logo.png";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isTeacher = user?.role === "teacher";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = isTeacher
    ? [
        { label: "Dashboard", path: "/teacher-dashboard" },
        { label: "Questions", path: "/manage-questions" },
      ]
    : [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Quiz", path: "/quiz" },
        { label: "Progress", path: "/progress" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to={isTeacher ? "/teacher-dashboard" : "/dashboard"} className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <img src={logo} alt="EduPredict" className="h-12 w-auto" />
            <span className="text-lg font-bold text-slate-950">
              EduPredict
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-50 text-primary"
                    : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100">
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
          </button>

          <Link
            to="/settings"
            className="hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100 sm:block"
          >
            <Settings size={19} />
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-primary">
              {getInitials(user?.name)}
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900">{user?.name || "User"}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
          >
            <LogOut size={19} />
          </button>
        </div>
      </div>

      <div className="flex border-t border-slate-100 bg-white px-4 py-2 md:hidden">
        <div className="grid w-full grid-cols-3 gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-center text-xs font-semibold ${
                  isActive ? "bg-blue-50 text-primary" : "text-slate-500"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
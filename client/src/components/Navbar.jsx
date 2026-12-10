import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenSquare, LayoutDashboard, ShieldCheck, LogOut, Menu, X, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          <span>
            Blog<span className="text-indigo-600">Sphere</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/blogs" className={navLinkClass}>
            Explore Blogs
          </NavLink>

          {user ? (
            <>
              <NavLink to="/create-blog" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <PenSquare className="w-4 h-4" /> Write
                </span>
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </span>
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5 text-amber-600">
                    <ShieldCheck className="w-4 h-4" /> Admin
                  </span>
                </NavLink>
              )}
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <Link to="/dashboard" className="text-sm font-medium text-slate-800 hover:text-indigo-600">
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-sm text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-700 hover:text-indigo-600 px-3 py-2"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-slate-600 hover:text-slate-900"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700">
            Home
          </Link>
          <Link to="/blogs" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700">
            Explore Blogs
          </Link>
          {user ? (
            <>
              <Link
                to="/create-blog"
                onClick={() => setMenuOpen(false)}
                className="block text-sm font-medium text-slate-700"
              >
                Write Blog
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="block text-sm font-medium text-slate-700"
              >
                Dashboard ({user.name})
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="block text-sm font-medium text-amber-600"
                >
                  Admin Panel
                </Link>
              )}
              <button onClick={handleLogout} className="block text-sm font-medium text-rose-600">
                Logout
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-3">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center text-sm font-medium border border-slate-300 py-2 rounded-lg"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center text-sm font-medium bg-indigo-600 text-white py-2 rounded-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
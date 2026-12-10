import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-white font-bold text-lg">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <span>BlogSphere</span>
        </div>
        <div className="flex gap-6 text-sm">
          <Link to="/" className="hover:text-white transition">
            Home
          </Link>
          <Link to="/blogs" className="hover:text-white transition">
            Blogs
          </Link>
          <Link to="/create-blog" className="hover:text-white transition">
            Write
          </Link>
        </div>
        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} BlogSphere MERN Platform. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
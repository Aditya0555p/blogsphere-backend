import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Login';
import Register from './pages/Register';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

const Placeholder = ({ title }) => (
  <div className="max-w-6xl mx-auto px-4 py-16 text-center">
    <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
    <p className="text-slate-500 mt-2">Coming up next!</p>
  </div>
);

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Placeholder title="Home Page" />} />
          <Route path="/blogs" element={<Placeholder title="Explore Blogs" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/create-blog"
            element={
              <ProtectedRoute>
                <Placeholder title="Create Blog Editor" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Placeholder title="User Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Placeholder title="Admin Panel" />
              </AdminRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
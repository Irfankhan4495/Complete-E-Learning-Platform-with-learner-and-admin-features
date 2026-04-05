'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const { user, userRole, logout } = useAuth();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-blue-600 hover:text-blue-700 transition">
            E-Learning Platform
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600 hidden sm:inline">
                  Hello, {user.name || user.email?.split('@')[0] || 'User'}
                </span>
                {userRole === 'admin' ? (
                  <>
                    <Link 
                      href="/admin/dashboard" 
                      className="text-gray-700 hover:text-blue-600 transition"
                    >
                      Admin Panel
                    </Link>
                    <Link 
                      href="/admin/courses" 
                      className="text-gray-700 hover:text-blue-600 transition"
                    >
                      Manage Courses
                    </Link>
                  </>
                ) : (
                  <>
                    <Link 
                      href="/dashboard" 
                      className="text-gray-700 hover:text-blue-600 transition"
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/courses" 
                      className="text-gray-700 hover:text-blue-600 transition"
                    >
                      Courses
                    </Link>
                    <Link 
                      href="/enrollments" 
                      className="text-gray-700 hover:text-blue-600 transition"
                    >
                      My Enrollments
                    </Link>
                    <Link 
                      href="/map" 
                      className="text-gray-700 hover:text-blue-600 transition"
                    >
                      Map
                    </Link>
                  </>
                )}
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="text-gray-700 hover:text-blue-600 transition"
                >
                  Login
                </Link>
                <Link 
                  href="/register" 
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
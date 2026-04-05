'use client';

import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import Button from './Button';

export default function Navbar() {
  const { user, userRole, logout } = useAuth();

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">
            E-Learning Platform
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm">
                  Welcome, {user.name || user.email}
                </span>
                {userRole === 'learner' && (
                  <>
                    <Link href="/dashboard" className="hover:underline">Dashboard</Link>
                    <Link href="/courses" className="hover:underline">Courses</Link>
                    <Link href="/enrollments" className="hover:underline">My Enrollments</Link>
                    <Link href="/map" className="hover:underline">Map</Link>
                  </>
                )}
                {userRole === 'admin' && (
                  <>
                    <Link href="/admin/dashboard" className="hover:underline">Admin</Link>
                    <Link href="/admin/courses" className="hover:underline">Manage Courses</Link>
                    <Link href="/admin/users" className="hover:underline">Users</Link>
                  </>
                )}
                <Button variant="secondary" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="secondary">Login</Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
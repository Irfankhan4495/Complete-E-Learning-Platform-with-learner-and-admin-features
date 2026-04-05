'use client';

import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
      <p className="text-gray-600 mb-8">
        Welcome back, {user?.name || user?.email?.split('@')[0] || 'Admin'}!
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/courses" className="block">
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition cursor-pointer">
            <h2 className="text-xl font-semibold mb-2">Manage Courses</h2>
            <p className="text-gray-600">Create, edit, or delete courses</p>
          </div>
        </Link>
        
        <Link href="/admin/users" className="block">
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition cursor-pointer">
            <h2 className="text-xl font-semibold mb-2">Manage Users</h2>
            <p className="text-gray-600">View and manage all users</p>
          </div>
        </Link>
        
        <Link href="/admin/enrollments" className="block">
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition cursor-pointer">
            <h2 className="text-xl font-semibold mb-2">Manage Enrollments</h2>
            <p className="text-gray-600">View and manage course enrollments</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
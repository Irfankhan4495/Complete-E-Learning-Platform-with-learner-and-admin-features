'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import Card from '@/components/shared/Card';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    enrollments: 0,
    providers: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentEnrollments, setRecentEnrollments] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersSnap, coursesSnap, enrollmentsSnap, providersSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'courses')),
        getDocs(collection(db, 'enrollments')),
        getDocs(collection(db, 'providers'))
      ]);

      setStats({
        users: usersSnap.size,
        courses: coursesSnap.size,
        enrollments: enrollmentsSnap.size,
        providers: providersSnap.size
      });

      // Get recent enrollments
      const recent = enrollmentsSnap.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => new Date(b.enrollmentDate) - new Date(a.enrollmentDate))
        .slice(0, 5);
      setRecentEnrollments(recent);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-gray-600 mb-8">Welcome back, {user?.name || user?.email}</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-gray-500 mb-2">Total Users</h3>
          <p className="text-3xl font-bold text-blue-600">{stats.users}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-gray-500 mb-2">Total Courses</h3>
          <p className="text-3xl font-bold text-green-600">{stats.courses}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-gray-500 mb-2">Total Enrollments</h3>
          <p className="text-3xl font-bold text-purple-600">{stats.enrollments}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-gray-500 mb-2">Total Providers</h3>
          <p className="text-3xl font-bold text-orange-600">{stats.providers}</p>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link href="/admin/courses/create" className="bg-blue-600 text-white p-6 rounded-lg text-center hover:bg-blue-700">
          <h3 className="text-xl font-bold mb-2">+ Add New Course</h3>
          <p>Create and publish new courses</p>
        </Link>
        <Link href="/admin/courses" className="bg-green-600 text-white p-6 rounded-lg text-center hover:bg-green-700">
          <h3 className="text-xl font-bold mb-2">Manage Courses</h3>
          <p>Edit or remove existing courses</p>
        </Link>
        <Link href="/admin/users" className="bg-purple-600 text-white p-6 rounded-lg text-center hover:bg-purple-700">
          <h3 className="text-xl font-bold mb-2">Manage Users</h3>
          <p>View and manage all users</p>
        </Link>
      </div>

      {/* Recent Activity */}
      <h2 className="text-2xl font-bold mb-4">Recent Enrollments</h2>
      <Card className="p-6">
        {recentEnrollments.length === 0 ? (
          <p className="text-gray-500">No recent enrollments</p>
        ) : (
          <div className="space-y-4">
            {recentEnrollments.map((enrollment) => (
              <div key={enrollment.id} className="flex justify-between items-center border-b pb-3">
                <div>
                  <p className="font-semibold">{enrollment.courseName}</p>
                  <p className="text-sm text-gray-500">User ID: {enrollment.userId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">${enrollment.fees}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
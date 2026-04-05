'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import Link from 'next/link';
import Card from '@/components/shared/Card';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function LearnerDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch user's enrollments
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('userId', '==', user.uid)
      );
      const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
      const enrolledCourses = enrollmentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEnrollments(enrolledCourses);

      // Fetch recommended courses (recently added)
      const coursesQuery = query(collection(db, 'courses'));
      const coursesSnapshot = await getDocs(coursesQuery);
      const courses = coursesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRecommendedCourses(courses.slice(0, 6));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name || user?.email}!</h1>
      <p className="text-gray-600 mb-8">Continue your learning journey</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2">Active Enrollments</h3>
          <p className="text-3xl font-bold text-blue-600">
            {enrollments.filter(e => e.status === 'active').length}
          </p>
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2">Completed Courses</h3>
          <p className="text-3xl font-bold text-green-600">
            {enrollments.filter(e => e.status === 'completed').length}
          </p>
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2">Learning Progress</h3>
          <p className="text-3xl font-bold text-purple-600">
            {Math.round((enrollments.filter(e => e.status === 'completed').length / 
              (enrollments.length || 1)) * 100)}%
          </p>
        </Card>
      </div>

      {/* Recommended Courses */}
      <h2 className="text-2xl font-bold mb-4">Recommended for You</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {recommendedCourses.map((course) => (
          <Link href={`/courses/${course.id}`} key={course.id}>
            <Card className="p-4 hover:shadow-lg transition">
              <h3 className="font-semibold text-lg mb-2">{course.courseName}</h3>
              <p className="text-gray-600 text-sm mb-2">{course.providerName}</p>
              <p className="text-gray-500 text-sm mb-2">Level: {course.level}</p>
              <div className="flex justify-between items-center mt-3">
                <span className="text-blue-600 font-bold">${course.fees}</span>
                <span className="text-sm text-gray-500">
                  {course.availableSeats} seats left
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Links */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/courses"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Browse Courses
          </Link>
          <Link
            href="/enrollments"
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            My Enrollments
          </Link>
          <Link
            href="/map"
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            Find Providers
          </Link>
        </div>
      </div>
    </div>
  );
}
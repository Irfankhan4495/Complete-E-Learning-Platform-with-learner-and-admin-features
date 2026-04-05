'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import Card from '@/components/shared/Card';
import Button from '@/components/shared/Button';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

export default function EnrollmentsPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(null);

  useEffect(() => {
    if (user) {
      fetchEnrollments();
    }
  }, [user]);

  const fetchEnrollments = async () => {
    try {
      const enrollmentsQuery = query(
        collection(db, 'enrollments'),
        where('userId', '==', user.uid)
      );
      const snapshot = await getDocs(enrollmentsQuery);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEnrollments(data);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      toast.error('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (enrollmentId, courseId) => {
    if (!confirm('Are you sure you want to withdraw from this course?')) return;

    setWithdrawing(enrollmentId);
    try {
      // Update enrollment status
      const enrollmentRef = doc(db, 'enrollments', enrollmentId);
      await updateDoc(enrollmentRef, {
        status: 'withdrawn',
        withdrawnAt: new Date().toISOString()
      });

      // Restore course seat
      const courseRef = doc(db, 'courses', courseId);
      const courseDoc = await getDoc(courseRef);
      if (courseDoc.exists()) {
        await updateDoc(courseRef, {
          availableSeats: courseDoc.data().availableSeats + 1
        });
      }

      toast.success('Successfully withdrawn from course');
      fetchEnrollments();
    } catch (error) {
      console.error('Withdrawal error:', error);
      toast.error('Failed to withdraw');
    } finally {
      setWithdrawing(null);
    }
  };

  const currentEnrollments = enrollments.filter(e => e.status === 'active');
  const pastEnrollments = enrollments.filter(e => e.status === 'completed' || e.status === 'withdrawn');

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Enrollments</h1>

      {/* Current Enrollments */}
      <h2 className="text-2xl font-semibold mb-4">Current Courses</h2>
      {currentEnrollments.length === 0 ? (
        <p className="text-gray-500 mb-8">You are not enrolled in any courses.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {currentEnrollments.map((enrollment) => (
            <Card key={enrollment.id} className="p-4">
              <h3 className="font-semibold text-lg mb-2">{enrollment.courseName}</h3>
              <p className="text-gray-600 mb-1">Enrolled: {new Date(enrollment.enrollmentDate).toLocaleDateString()}</p>
              <p className="text-gray-600 mb-1">Paid: ${enrollment.fees}</p>
              <div className="flex justify-between items-center mt-4">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleWithdraw(enrollment.id, enrollment.courseId)}
                  disabled={withdrawing === enrollment.id}
                >
                  {withdrawing === enrollment.id ? 'Processing...' : 'Withdraw'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => window.location.href = `/courses/${enrollment.courseId}`}
                >
                  View Course
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Past Enrollments */}
      <h2 className="text-2xl font-semibold mb-4">Past Courses</h2>
      {pastEnrollments.length === 0 ? (
        <p className="text-gray-500">No past enrollments.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pastEnrollments.map((enrollment) => (
            <Card key={enrollment.id} className="p-4 opacity-75">
              <h3 className="font-semibold text-lg mb-2">{enrollment.courseName}</h3>
              <p className="text-gray-600 mb-1">
                Status: <span className="capitalize">{enrollment.status}</span>
              </p>
              <p className="text-gray-600 mb-1">
                Enrolled: {new Date(enrollment.enrollmentDate).toLocaleDateString()}
              </p>
              {enrollment.withdrawnAt && (
                <p className="text-gray-500 text-sm">
                  Withdrawn: {new Date(enrollment.withdrawnAt).toLocaleDateString()}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
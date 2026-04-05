'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/shared/Button';
import PaymentSimulation from '@/components/learner/PaymentSimulation';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const courseDoc = await getDoc(doc(db, 'courses', id));
      if (courseDoc.exists()) {
        setCourse({ id: courseDoc.id, ...courseDoc.data() });
        
        if (user) {
          // Check if already enrolled
          const enrollmentsQuery = query(
            collection(db, 'enrollments'),
            where('userId', '==', user.uid),
            where('courseId', '==', id)
          );
          const enrollments = await getDocs(enrollmentsQuery);
          setIsEnrolled(!enrollments.empty);
        }
      } else {
        toast.error('Course not found');
        router.push('/courses');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = () => {
    if (!user) {
      toast.error('Please login to enroll');
      router.push('/login');
      return;
    }
    setShowPayment(true);
  };

  if (loading) return <LoadingSpinner />;
  if (!course) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-6 text-blue-600 hover:underline"
      >
        ← Back to Courses
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6">
          <h1 className="text-3xl font-bold mb-4">{course.courseName}</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-gray-600 mb-2">
                <strong>Provider:</strong> {course.providerName}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Instructor:</strong> {course.instructor}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Location:</strong> {course.location}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Level:</strong> {course.level}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Credit Hours:</strong> {course.creditHours}
              </p>
            </div>
            <div>
              <p className="text-gray-600 mb-2">
                <strong>Start Time:</strong> {new Date(course.startTime).toLocaleString()}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Duration:</strong> {course.numberOfWeeks} weeks
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Fee:</strong> ${course.fees}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Available Seats:</strong> {course.availableSeats} / {course.maxCapacity}
              </p>
            </div>
          </div>

          {!isEnrolled && course.availableSeats > 0 && (
            <Button
              variant="primary"
              onClick={handleEnroll}
              className="w-full md:w-auto"
            >
              Enroll Now
            </Button>
          )}

          {isEnrolled && (
            <div className="bg-green-100 text-green-800 p-4 rounded-lg">
              ✓ You are enrolled in this course
            </div>
          )}

          {course.availableSeats === 0 && !isEnrolled && (
            <div className="bg-red-100 text-red-800 p-4 rounded-lg">
              This course is full
            </div>
          )}
        </div>
      </div>

      {showPayment && (
        <PaymentSimulation
          course={course}
          onConfirm={() => {
            setShowPayment(false);
            fetchCourseDetails();
          }}
          onCancel={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}
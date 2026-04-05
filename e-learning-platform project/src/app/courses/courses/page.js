'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import CourseSearch from '@/components/learner/CourseSearch';
import CourseCard from '@/components/learner/CourseCard';
import PaymentSimulation from '@/components/learner/PaymentSimulation';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async (filters = {}) => {
    setLoading(true);
    try {
      let coursesQuery = collection(db, 'courses');
      let constraints = [];

      if (filters.subject) {
        constraints.push(where('courseName', '>=', filters.subject));
        constraints.push(where('courseName', '<=', filters.subject + '\uf8ff'));
      }
      if (filters.level && filters.level !== '') {
        constraints.push(where('level', '==', filters.level));
      }
      if (filters.location) {
        constraints.push(where('location', '>=', filters.location));
        constraints.push(where('location', '<=', filters.location + '\uf8ff'));
      }

      const q = constraints.length > 0 ? query(coursesQuery, ...constraints) : coursesQuery;
      const snapshot = await getDocs(q);
      const coursesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (course) => {
    if (!user) {
      toast.error('Please login to enroll');
      return;
    }

    // Check if already enrolled
    const enrollmentsRef = collection(db, 'enrollments');
    const q = query(
      enrollmentsRef,
      where('userId', '==', user.uid),
      where('courseId', '==', course.id)
    );
    const existing = await getDocs(q);
    
    if (!existing.empty) {
      toast.error('You are already enrolled in this course');
      return;
    }

    if (course.availableSeats <= 0) {
      toast.error('Course is full');
      return;
    }

    setSelectedCourse(course);
    setShowPayment(true);
  };

  const handlePaymentConfirm = async () => {
    try {
      // Create enrollment
      const enrollment = {
        userId: user.uid,
        courseId: selectedCourse.id,
        courseName: selectedCourse.courseName,
        fees: selectedCourse.fees,
        enrollmentDate: new Date().toISOString(),
        paymentStatus: 'paid',
        status: 'active'
      };

      await addDoc(collection(db, 'enrollments'), enrollment);

      // Update course seats
      const courseRef = doc(db, 'courses', selectedCourse.id);
      await updateDoc(courseRef, {
        availableSeats: selectedCourse.availableSeats - 1
      });

      toast.success('Enrollment successful!');
      setShowPayment(false);
      setSelectedCourse(null);
      fetchCourses(); // Refresh courses
    } catch (error) {
      console.error('Enrollment error:', error);
      toast.error('Enrollment failed. Please try again.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Browse Courses</h1>
      <CourseSearch onSearch={fetchCourses} />
      
      {courses.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No courses found. Try adjusting your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEnroll={() => handleEnroll(course)}
            />
          ))}
        </div>
      )}

      {showPayment && selectedCourse && (
        <PaymentSimulation
          course={selectedCourse}
          onConfirm={handlePaymentConfirm}
          onCancel={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}
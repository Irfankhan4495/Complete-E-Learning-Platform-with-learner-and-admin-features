'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, userRole } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCourseDetails();
    }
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
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    setPaymentProcessing(true);
    
    // Simulate payment processing
    setTimeout(async () => {
      try {
        // Create enrollment
        const enrollmentData = {
          userId: user.uid,
          courseId: course.id,
          courseName: course.courseName,
          userName: user.name || user.email,
          userEmail: user.email,
          enrollmentDate: new Date().toISOString(),
          status: 'active',
          paymentStatus: 'paid',
          fees: course.fees,
          createdAt: new Date().toISOString()
        };
        
        const enrollmentsRef = collection(db, 'enrollments');
        await addDoc(enrollmentsRef, enrollmentData);
        
        // Update course seats
        const courseRef = doc(db, 'courses', course.id);
        await updateDoc(courseRef, {
          availableSeats: course.availableSeats - 1
        });
        
        toast.success('Enrollment successful! Welcome to the course!');
        setShowPaymentModal(false);
        setIsEnrolled(true);
        fetchCourseDetails();
      } catch (error) {
        console.error('Enrollment error:', error);
        toast.error('Failed to enroll. Please try again.');
      } finally {
        setPaymentProcessing(false);
      }
    }, 2000);
  };

  const getLevelColor = (level) => {
    switch(level) {
      case 'Beginner':
        return { bg: '#d1fae5', text: '#065f46' };
      case 'Intermediate':
        return { bg: '#fed7aa', text: '#92400e' };
      case 'Advanced':
        return { bg: '#fee2e2', text: '#991b1b' };
      default:
        return { bg: '#f3f4f6', text: '#374151' };
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#6b7280' }}>Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '48px',
        backgroundColor: '#f9fafb',
        borderRadius: '16px',
        margin: '48px auto',
        maxWidth: '600px'
      }}>
        <svg style={{ width: '64px', height: '64px', margin: '0 auto 16px', color: '#9ca3af' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <p style={{ color: '#6b7280', fontSize: '18px' }}>Course not found</p>
        <Link href="/courses">
          <button style={{
            marginTop: '20px',
            padding: '10px 24px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer'
          }}>
            Browse Courses
          </button>
        </Link>
      </div>
    );
  }

  const levelColor = getLevelColor(course.level);
  const seatPercentage = (course.availableSeats / course.maxCapacity) * 100;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 20px',
          backgroundColor: '#f3f4f6',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          marginBottom: '24px',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#e5e7eb';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#f3f4f6';
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back to Courses
      </button>

      {/* Course Content */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '32px'
      }}>
        {/* Left Column - Course Info */}
        <div>
          {/* Course Header */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '20px',
              backgroundColor: levelColor.bg,
              color: levelColor.text,
              fontSize: '12px',
              fontWeight: '600',
              marginBottom: '16px'
            }}>
              {course.level}
            </div>
            <h1 style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '16px'
            }}>
              {course.courseName}
            </h1>
            <div style={{
              display: 'flex',
              gap: '24px',
              flexWrap: 'wrap',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                  <path d="M19 21v-2a4 4 0 00-4-4H9a4 4 0 00-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span style={{ color: '#6b7280' }}>{course.providerName}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span style={{ color: '#6b7280' }}>Instructor: {course.instructor}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span style={{ color: '#6b7280' }}>{course.creditHours} Credit Hours</span>
              </div>
            </div>
          </div>

          {/* Course Description Section */}
          <div style={{
            backgroundColor: '#f9fafb',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>About This Course</h3>
            <p style={{ color: '#4b5563', lineHeight: '1.6' }}>
              This comprehensive {course.level} level course is designed to help you master {course.courseName}. 
              Over {course.numberOfWeeks} weeks, you'll learn from industry expert {course.instructor} 
              and gain practical skills that you can apply immediately.
            </p>
          </div>

          {/* Course Details Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
              <span style={{ fontSize: '24px' }}>📍</span>
              <div>
                <p style={{ fontSize: '12px', color: '#6b7280' }}>Location</p>
                <p style={{ fontWeight: '500', color: '#1f2937' }}>{course.location}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
              <span style={{ fontSize: '24px' }}>⏰</span>
              <div>
                <p style={{ fontSize: '12px', color: '#6b7280' }}>Duration</p>
                <p style={{ fontWeight: '500', color: '#1f2937' }}>{course.numberOfWeeks} Weeks</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
              <span style={{ fontSize: '24px' }}>📅</span>
              <div>
                <p style={{ fontSize: '12px', color: '#6b7280' }}>Start Date</p>
                <p style={{ fontWeight: '500', color: '#1f2937' }}>
                  {course.startTime ? new Date(course.startTime).toLocaleDateString() : 'Flexible'}
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
              <span style={{ fontSize: '24px' }}>🎓</span>
              <div>
                <p style={{ fontSize: '12px', color: '#6b7280' }}>Certificate</p>
                <p style={{ fontWeight: '500', color: '#1f2937' }}>Certificate of Completion</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Enrollment Card */}
        <div>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            border: '1px solid #f0f0f0',
            position: 'sticky',
            top: '100px'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '24px',
              textAlign: 'center',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px'
            }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'white' }}>
                ${course.fees}
              </div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                One-time payment
              </div>
            </div>

            <div style={{ padding: '24px' }}>
              {/* Seat Availability */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  color: '#6b7280',
                  marginBottom: '8px'
                }}>
                  <span>Available Seats</span>
                  <span>{course.availableSeats} / {course.maxCapacity}</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#e5e7eb',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${seatPercentage}%`,
                    height: '100%',
                    backgroundColor: seatPercentage === 0 ? '#ef4444' : seatPercentage < 30 ? '#f59e0b' : '#10b981',
                    transition: 'width 0.3s'
                  }} />
                </div>
              </div>

              {/* What's Included */}
              <div style={{ marginBottom: '24px' }}>
                <p style={{ fontWeight: '600', marginBottom: '12px' }}>What's Included:</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span style={{ fontSize: '13px' }}>{course.creditHours} hours of video content</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span style={{ fontSize: '13px' }}>Downloadable resources</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span style={{ fontSize: '13px' }}>Certificate of completion</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span style={{ fontSize: '13px' }}>Lifetime access</span>
                  </div>
                </div>
              </div>

              {/* Enroll Button */}
              {isEnrolled ? (
                <div style={{
                  backgroundColor: '#d1fae5',
                  padding: '16px',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#065f46" strokeWidth="2" style={{ margin: '0 auto 8px' }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <p style={{ color: '#065f46', fontWeight: '500' }}>You are enrolled in this course!</p>
                  <Link href="/dashboard">
                    <button style={{
                      marginTop: '12px',
                      padding: '8px 16px',
                      backgroundColor: '#065f46',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}>
                      Go to Dashboard
                    </button>
                  </Link>
                </div>
              ) : course.availableSeats === 0 ? (
                <div style={{
                  backgroundColor: '#fee2e2',
                  padding: '16px',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <p style={{ color: '#991b1b', fontWeight: '500' }}>Course is full</p>
                  <p style={{ fontSize: '13px', color: '#7f1d1d' }}>No seats available</p>
                </div>
              ) : (
                <button
                  onClick={handleEnroll}
                  style={{
                    width: '100%',
                    padding: '16px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#2563eb';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#3b82f6';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Enroll Now
                </button>
              )}

              <p style={{
                fontSize: '11px',
                color: '#9ca3af',
                textAlign: 'center',
                marginTop: '16px'
              }}>
                30-day money-back guarantee
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '24px',
            maxWidth: '450px',
            width: '100%',
            padding: '32px',
            animation: 'fadeInUp 0.3s ease-out'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                backgroundColor: '#dbeafe',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '8px' }}>Complete Your Enrollment</h3>
              <p style={{ color: '#6b7280' }}>Course: {course.courseName}</p>
              <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6', marginTop: '12px' }}>
                ${course.fees}
              </p>
            </div>

            <div style={{
              backgroundColor: '#f9fafb',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Subtotal</span>
                <span>${course.fees}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Tax</span>
                <span>$0.00</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '8px',
                borderTop: '1px solid #e5e7eb',
                fontWeight: 'bold'
              }}>
                <span>Total</span>
                <span>${course.fees}</span>
              </div>
            </div>

            <button
              onClick={handlePayment}
              disabled={paymentProcessing}
              style={{
                width: '100%',
                padding: '14px',
                backgroundColor: paymentProcessing ? '#9ca3af' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: paymentProcessing ? 'not-allowed' : 'pointer',
                marginBottom: '12px'
              }}
            >
              {paymentProcessing ? 'Processing...' : `Pay $${course.fees}`}
            </button>

            <button
              onClick={() => setShowPaymentModal(false)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#f3f4f6',
                border: 'none',
                borderRadius: '12px',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>

            <p style={{
              fontSize: '11px',
              color: '#9ca3af',
              textAlign: 'center',
              marginTop: '16px'
            }}>
              This is a simulated payment. No real charge will be made.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
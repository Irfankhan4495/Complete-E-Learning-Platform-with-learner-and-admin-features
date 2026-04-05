'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

export default function HomePage() {
  const { user, userRole, loading: authLoading } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalProviders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      const coursesQuery = query(
        collection(db, 'courses'),
        orderBy('createdAt', 'desc'),
        limit(6)
      );
      const coursesSnapshot = await getDocs(coursesQuery);
      const coursesData = coursesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setFeaturedCourses(coursesData);

      const [coursesSnap, usersSnap, providersSnap] = await Promise.all([
        getDocs(collection(db, 'courses')),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'providers'))
      ]);

      setStats({
        totalCourses: coursesSnap.size,
        totalStudents: usersSnap.size,
        totalProviders: providersSnap.size
      });
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    return userRole === 'admin' ? '/admin/dashboard' : '/dashboard';
  };

  const getDashboardText = () => {
    if (!user) return 'Get Started';
    return userRole === 'admin' ? 'Go to Admin Panel' : 'Go to Dashboard';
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

  if (authLoading || loading) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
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
          <p style={{ color: '#6b7280' }}>Loading amazing content...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '24px',
        padding: '48px 32px',
        marginBottom: '48px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          backgroundColor: 'rgba(255,255,255,0.1)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-80px',
          left: '-80px',
          width: '250px',
          height: '250px',
          backgroundColor: 'rgba(255,255,255,0.08)',
          borderRadius: '50%'
        }}></div>
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '800',
            color: 'white',
            marginBottom: '16px',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            Learn Anything, Anywhere
          </h1>
          <p style={{
            fontSize: '18px',
            color: 'rgba(255,255,255,0.95)',
            marginBottom: '32px',
            maxWidth: '600px',
            margin: '0 auto 32px auto'
          }}>
            Join thousands of learners and take your skills to the next level with our comprehensive online courses.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={getDashboardLink()}>
              <button style={{
                padding: '14px 32px',
                backgroundColor: 'white',
                color: '#667eea',
                border: 'none',
                borderRadius: '50px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
              }}>
                {getDashboardText()}
              </button>
            </Link>
            <Link href="/courses">
              <button style={{
                padding: '14px 32px',
                backgroundColor: 'transparent',
                color: 'white',
                border: '2px solid white',
                borderRadius: '50px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
                e.currentTarget.style.color = '#667eea';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'white';
              }}>
                Browse Courses
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '24px',
        marginBottom: '48px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          borderBottom: '4px solid #3b82f6'
        }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#3b82f6', marginBottom: '8px' }}>
            {stats.totalCourses}+
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>Expert-Led Courses</div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          borderBottom: '4px solid #10b981'
        }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#10b981', marginBottom: '8px' }}>
            {stats.totalStudents}+
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>Active Learners</div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          borderBottom: '4px solid #8b5cf6'
        }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#8b5cf6', marginBottom: '8px' }}>
            {stats.totalProviders}+
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>Trusted Providers</div>
        </div>
      </div>

      {/* Featured Courses Section */}
      <div style={{ marginBottom: '48px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>
            Featured Courses
          </h2>
          <Link href="/courses">
            <span style={{
              color: '#3b82f6',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              View All Courses →
            </span>
          </Link>
        </div>

        {featuredCourses.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '48px',
            backgroundColor: '#f9fafb',
            borderRadius: '16px'
          }}>
            <p style={{ color: '#6b7280' }}>No courses available yet. Check back soon!</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {featuredCourses.map((course) => {
              const levelColor = getLevelColor(course.level);
              const seatPercentage = (course.availableSeats / course.maxCapacity) * 100;
              
              return (
                <Link href={`/courses/${course.id}`} key={course.id} style={{ textDecoration: 'none' }}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s',
                    height: '100%',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 20px 30px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
                  }}>
                    {/* Course Image */}
                    <div style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      height: '140px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <span style={{ fontSize: '48px' }}>📚</span>
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        backgroundColor: levelColor.bg,
                        color: levelColor.text,
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {course.level}
                      </div>
                    </div>

                    {/* Course Content */}
                    <div style={{ padding: '20px' }}>
                      <h3 style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: '#1f2937',
                        marginBottom: '8px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {course.courseName}
                      </h3>
                      <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>
                        {course.providerName}
                      </p>
                      <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
                        👨‍🏫 {course.instructor}
                      </p>

                      {/* Progress Bar */}
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          color: '#6b7280',
                          marginBottom: '4px'
                        }}>
                          <span>Available Seats</span>
                          <span>{course.availableSeats} / {course.maxCapacity}</span>
                        </div>
                        <div style={{
                          width: '100%',
                          height: '6px',
                          backgroundColor: '#e5e7eb',
                          borderRadius: '3px',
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

                      {/* Price and Hours */}
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: '1px solid #f0f0f0',
                        paddingTop: '12px',
                        marginTop: '8px'
                      }}>
                        <div>
                          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#3b82f6' }}>
                            ${course.fees}
                          </span>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}> / course</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          ⏱️ {course.creditHours} hours
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Features Section */}
      <div style={{ marginBottom: '48px' }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: 'bold',
          textAlign: 'center',
          color: '#1f2937',
          marginBottom: '32px'
        }}>
          Why Choose Our Platform?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '24px'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '28px',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 20px rgba(0,0,0,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎓</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Expert Instructors</h3>
            <p style={{ fontSize: '13px', color: '#6b7280' }}>
              Learn from industry professionals with years of experience
            </p>
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '28px',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 20px rgba(0,0,0,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📱</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Learn Anywhere</h3>
            <p style={{ fontSize: '13px', color: '#6b7280' }}>
              Access courses on desktop, tablet, or mobile devices
            </p>
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '28px',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 20px rgba(0,0,0,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📜</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Certificates</h3>
            <p style={{ fontSize: '13px', color: '#6b7280' }}>
              Earn certificates upon course completion
            </p>
          </div>
          <div style={{
            backgroundColor: 'white',
            padding: '28px',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 20px rgba(0,0,0,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Community Support</h3>
            <p style={{ fontSize: '13px', color: '#6b7280' }}>
              Join a community of learners and get support
            </p>
          </div>
        </div>
      </div>

      {/* Call to Action Section */}
      {!user && (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '24px',
          padding: '48px 32px',
          textAlign: 'center'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '16px'
          }}>
            Ready to Start Your Learning Journey?
          </h2>
          <p style={{
            fontSize: '16px',
            color: 'rgba(255,255,255,0.95)',
            marginBottom: '32px',
            maxWidth: '500px',
            margin: '0 auto 32px auto'
          }}>
            Join thousands of learners and start mastering new skills today.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register">
              <button style={{
                padding: '14px 32px',
                backgroundColor: 'white',
                color: '#667eea',
                border: 'none',
                borderRadius: '50px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                Create Free Account
              </button>
            </Link>
            <Link href="/courses">
              <button style={{
                padding: '14px 32px',
                backgroundColor: 'transparent',
                color: 'white',
                border: '2px solid white',
                borderRadius: '50px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
                e.currentTarget.style.color = '#667eea';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'white';
              }}>
                Browse Courses
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* Welcome Back Section for Logged-in Users */}
      {user && (
        <div style={{
          background: 'linear-gradient(135deg, #d1fae5 0%, #dbeafe 100%)',
          borderRadius: '24px',
          padding: '40px 32px',
          textAlign: 'center'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '8px'
          }}>
            Welcome back, {user.name?.split(' ')[0] || 'Learner'}! 👋
          </h2>
          <p style={{ fontSize: '16px', color: '#4b5563', marginBottom: '24px' }}>
            Continue your learning journey from where you left off.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={getDashboardLink()}>
              <button style={{
                padding: '12px 28px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '50px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                Go to Dashboard
              </button>
            </Link>
            <Link href="/courses">
              <button style={{
                padding: '12px 28px',
                backgroundColor: 'transparent',
                color: '#3b82f6',
                border: '2px solid #3b82f6',
                borderRadius: '50px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#3b82f6';
              }}>
                Explore New Courses
              </button>
            </Link>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
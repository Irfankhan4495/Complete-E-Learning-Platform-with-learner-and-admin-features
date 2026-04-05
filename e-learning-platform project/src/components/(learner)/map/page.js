'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import dynamic from 'next/dynamic';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

// Dynamically import map component
const ProviderMap = dynamic(
  () => import('@/components/learner/ProviderMap'),
  { ssr: false, loading: () => <LoadingSpinner /> }
);

export default function MapPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const providersSnapshot = await getDocs(collection(db, 'providers'));
      const coursesSnapshot = await getDocs(collection(db, 'courses'));

      const coursesByProvider = {};
      coursesSnapshot.docs.forEach(doc => {
        const course = { id: doc.id, ...doc.data() };
        if (!coursesByProvider[course.providerName]) {
          coursesByProvider[course.providerName] = [];
        }
        coursesByProvider[course.providerName].push(course);
      });

      const providersData = providersSnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          courses: coursesByProvider[doc.data().providerName] || []
        }))
        .filter(provider => provider.latitude && provider.longitude);

      setProviders(providersData);
    } catch (error) {
      console.error('Error fetching providers:', error);
      toast.error('Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = (course) => {
    toast.success(`Redirecting to enroll in ${course.courseName}`);
    setTimeout(() => {
      window.location.href = `/courses/${course.id}`;
    }, 1000);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Find Course Providers</h1>
      <p className="text-gray-600 mb-6">
        Click on any marker to see available courses and enroll directly
      </p>

      {providers.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">No providers found with location data.</p>
        </div>
      ) : (
        <ProviderMap providers={providers} onEnroll={handleEnroll} />
      )}

      <div className="mt-6 text-sm text-gray-500 text-center">
        <p>📍 Showing {providers.length} providers with available courses</p>
        <p>🗺️ Map data provided by OpenStreetMap</p>
      </div>
    </div>
  );
}
'use client';

import ProtectedRoute from '@/components/shared/ProtectedRoute';
import CourseForm from '@/components/admin/CourseForm';

export default function CreateCoursePage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <CourseForm />
    </ProtectedRoute>
  );
}
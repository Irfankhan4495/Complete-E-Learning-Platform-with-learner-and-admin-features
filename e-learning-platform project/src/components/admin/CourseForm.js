'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, setDoc, updateDoc, addDoc, collection } from 'firebase/firestore';
import InputField from '../shared/InputField';
import Button from '../shared/Button';
import toast from 'react-hot-toast';

export default function CourseForm({ courseId = null, initialData = null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    courseName: '',
    providerName: '',
    location: '',
    instructor: '',
    level: 'Beginner',
    creditHours: '',
    startTime: '',
    numberOfWeeks: '',
    fees: '',
    maxCapacity: '',
    availableSeats: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        courseName: initialData.courseName || '',
        providerName: initialData.providerName || '',
        location: initialData.location || '',
        instructor: initialData.instructor || '',
        level: initialData.level || 'Beginner',
        creditHours: initialData.creditHours || '',
        startTime: initialData.startTime || '',
        numberOfWeeks: initialData.numberOfWeeks || '',
        fees: initialData.fees || '',
        maxCapacity: initialData.maxCapacity || '',
        availableSeats: initialData.availableSeats || initialData.maxCapacity || ''
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const courseData = {
        ...formData,
        creditHours: parseInt(formData.creditHours),
        numberOfWeeks: parseInt(formData.numberOfWeeks),
        fees: parseFloat(formData.fees),
        maxCapacity: parseInt(formData.maxCapacity),
        availableSeats: parseInt(formData.availableSeats) || parseInt(formData.maxCapacity),
        updatedAt: new Date().toISOString()
      };

      if (courseId) {
        // Update existing course
        await updateDoc(doc(db, 'courses', courseId), courseData);
        toast.success('Course updated successfully');
      } else {
        // Create new course
        courseData.createdAt = new Date().toISOString();
        await addDoc(collection(db, 'courses'), courseData);
        toast.success('Course created successfully');
      }

      router.push('/admin/courses');
    } catch (error) {
      console.error('Error saving course:', error);
      toast.error('Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">
        {courseId ? 'Edit Course' : 'Create New Course'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          label="Course Name"
          name="courseName"
          value={formData.courseName}
          onChange={handleChange}
          required
        />
        <InputField
          label="Provider Name"
          name="providerName"
          value={formData.providerName}
          onChange={handleChange}
          required
        />
        <InputField
          label="Location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
        />
        <InputField
          label="Instructor"
          name="instructor"
          value={formData.instructor}
          onChange={handleChange}
          required
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Level *</label>
          <select
            name="level"
            value={formData.level}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <InputField
          label="Credit Hours"
          name="creditHours"
          type="number"
          value={formData.creditHours}
          onChange={handleChange}
          required
        />
        <InputField
          label="Start Time"
          name="startTime"
          type="datetime-local"
          value={formData.startTime}
          onChange={handleChange}
          required
        />
        <InputField
          label="Number of Weeks"
          name="numberOfWeeks"
          type="number"
          value={formData.numberOfWeeks}
          onChange={handleChange}
          required
        />
        <InputField
          label="Fees ($)"
          name="fees"
          type="number"
          step="0.01"
          value={formData.fees}
          onChange={handleChange}
          required
        />
        <InputField
          label="Maximum Capacity"
          name="maxCapacity"
          type="number"
          value={formData.maxCapacity}
          onChange={handleChange}
          required
        />
        {courseId && (
          <InputField
            label="Available Seats"
            name="availableSeats"
            type="number"
            value={formData.availableSeats}
            onChange={handleChange}
            required
          />
        )}
      </div>

      <div className="flex gap-2 mt-6">
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving...' : courseId ? 'Update Course' : 'Create Course'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push('/admin/courses')}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
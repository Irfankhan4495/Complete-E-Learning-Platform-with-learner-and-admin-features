'use client';

import { useState } from 'react';
import InputField from '../shared/InputField';
import Button from '../shared/Button';

export default function CourseForm({ initialData, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(initialData || {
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
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
        <select
          name="level"
          value={formData.level}
          onChange={handleChange}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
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
      </div>
      
      <div className="flex gap-2 pt-4">
        <Button type="submit" variant="primary">
          {initialData ? 'Update Course' : 'Create Course'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
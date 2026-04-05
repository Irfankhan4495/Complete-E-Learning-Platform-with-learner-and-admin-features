'use client';

import { useState } from 'react';
import InputField from '../shared/InputField';
import Button from '../shared/Button';

export default function CourseSearch({ onSearch }) {
  const [filters, setFilters] = useState({
    subject: '',
    level: '',
    location: ''
  });

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters({ subject: '', level: '', location: '' });
    onSearch({});
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InputField
          label="Subject"
          name="subject"
          value={filters.subject}
          onChange={handleChange}
          placeholder="Search by subject"
        />
        <select
          name="level"
          value={filters.level}
          onChange={handleChange}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <InputField
          label="Location"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Search by location"
        />
      </div>
      <div className="flex gap-2 mt-4">
        <Button type="submit" variant="primary">Search</Button>
        <Button type="button" variant="secondary" onClick={handleReset}>Reset</Button>
      </div>
    </form>
  );
}
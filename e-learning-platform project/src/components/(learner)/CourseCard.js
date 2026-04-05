import Card from '../shared/Card';
import Button from '../shared/Button';

export default function CourseCard({ course, onEnroll }) {
  return (
    <Card className="p-4">
      <h3 className="text-xl font-semibold mb-2">{course.courseName}</h3>
      <p className="text-gray-600 mb-1">Provider: {course.providerName}</p>
      <p className="text-gray-600 mb-1">Instructor: {course.instructor}</p>
      <p className="text-gray-600 mb-1">Level: {course.level}</p>
      <p className="text-gray-600 mb-1">Location: {course.location}</p>
      <p className="text-gray-600 mb-2">Fee: ${course.fees}</p>
      <div className="flex justify-between items-center">
        <span className={`text-sm ${course.availableSeats > 0 ? 'text-green-600' : 'text-red-600'}`}>
          {course.availableSeats > 0 ? `${course.availableSeats} seats available` : 'Full'}
        </span>
        <Button 
          variant="primary" 
          onClick={() => onEnroll(course)}
          disabled={course.availableSeats === 0}
        >
          Enroll
        </Button>
      </div>
    </Card>
  );
}
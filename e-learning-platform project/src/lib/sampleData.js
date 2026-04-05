import { db } from './firebase';
import { collection, addDoc, getDocs } from 'firebase/firestore';

export async function addSampleCourses() {
  try {
    // Check if courses already exist
    const coursesSnapshot = await getDocs(collection(db, 'courses'));
    
    if (coursesSnapshot.empty) {
      console.log('Adding sample courses...');
      
      const sampleCourses = [
        {
          courseName: "Web Development Bootcamp",
          providerName: "Tech Academy",
          location: "London, UK",
          instructor: "John Smith",
          level: "Beginner",
          creditHours: 40,
          startTime: "2024-06-01T09:00:00Z",
          numberOfWeeks: 8,
          fees: 299.99,
          maxCapacity: 50,
          availableSeats: 25,
          createdAt: new Date().toISOString()
        },
        {
          courseName: "Advanced React Development",
          providerName: "Code Masters",
          location: "Manchester, UK",
          instructor: "Sarah Johnson",
          level: "Advanced",
          creditHours: 30,
          startTime: "2024-07-15T10:00:00Z",
          numberOfWeeks: 6,
          fees: 399.99,
          maxCapacity: 30,
          availableSeats: 15,
          createdAt: new Date().toISOString()
        },
        {
          courseName: "Python for Data Science",
          providerName: "Data Academy",
          location: "Birmingham, UK",
          instructor: "Mike Brown",
          level: "Intermediate",
          creditHours: 35,
          startTime: "2024-08-01T14:00:00Z",
          numberOfWeeks: 7,
          fees: 349.99,
          maxCapacity: 40,
          availableSeats: 20,
          createdAt: new Date().toISOString()
        }
      ];
      
      for (const course of sampleCourses) {
        await addDoc(collection(db, 'courses'), course);
      }
      
      console.log('✅ Sample courses added successfully!');
    } else {
      console.log('✅ Courses already exist');
    }
  } catch (error) { 
    console.error('Error adding sample courses:', error);
  }
}

// Add sample providers for the map
export async function addSampleProviders() {
  try {
    // Check if providers already exist
    const providersSnapshot = await getDocs(collection(db, 'providers'));
    
    if (providersSnapshot.empty) {
      console.log('Adding sample providers...');
      
      const sampleProviders = [
        {
          providerName: "Tech Academy",
          address: "123 Learning Street, London, UK",
          latitude: 51.5074,
          longitude: -0.1278,
          website: "https://techacademy.com",
          createdAt: new Date().toISOString()
        },
        {
          providerName: "Code Masters",
          address: "456 Coding Lane, Manchester, UK",
          latitude: 53.4808,
          longitude: -2.2426,
          website: "https://codemasters.com",
          createdAt: new Date().toISOString()
        },
        {
          providerName: "Data Academy",
          address: "789 Data Drive, Birmingham, UK",
          latitude: 52.4862,
          longitude: -1.8904,
          website: "https://dataacademy.com",
          createdAt: new Date().toISOString()
        }
      ];
      
      for (const provider of sampleProviders) {
        await addDoc(collection(db, 'providers'), provider);
      }
      
      console.log('✅ Sample providers added successfully!');
    } else {
      console.log('✅ Providers already exist');
    }
  } catch (error) {
    console.error('Error adding sample providers:', error);
  }
}
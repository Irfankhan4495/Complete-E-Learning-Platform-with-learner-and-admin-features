import { db } from '@/lib/firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get('subject');
    const level = searchParams.get('level');
    const location = searchParams.get('location');
    
    let coursesRef = db.collection('courses');
    
    if (subject) {
      coursesRef = coursesRef.where('courseName', '>=', subject).where('courseName', '<=', subject + '\uf8ff');
    }
    if (level) {
      coursesRef = coursesRef.where('level', '==', level);
    }
    if (location) {
      coursesRef = coursesRef.where('location', '>=', location).where('location', '<=', location + '\uf8ff');
    }
    
    const snapshot = await coursesRef.get();
    const courses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    return Response.json({ success: true, courses });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const course = {
      ...data,
      availableSeats: data.maxCapacity,
      createdAt: new Date().toISOString(),
    };
    
    const docRef = await db.collection('courses').add(course);
    
    return Response.json({ success: true, id: docRef.id });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
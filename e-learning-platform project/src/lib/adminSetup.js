import { auth, db } from './firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// Admin user credentials
const ADMIN_EMAIL = 'admin@elearning.com';
const ADMIN_PASSWORD = 'admin123';
const ADMIN_NAME = 'Admin User';

export async function setupAdminUser() {
  try {
    // Check if admin user already exists in Firestore
    const adminQuery = await getDoc(doc(db, 'users', 'admin_user'));
    
    if (!adminQuery.exists()) {
      console.log('Setting up admin user...');
      
      try {
        // Try to create admin user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
        const userId = userCredential.user.uid;
        
        // Create admin user document in Firestore with UID
        await setDoc(doc(db, 'users', userId), {
          name: ADMIN_NAME,
          email: ADMIN_EMAIL,
          role: 'admin',
          createdAt: new Date().toISOString(),
        });
        
        // Also create a reference with email as ID for easy lookup
        await setDoc(doc(db, 'users', ADMIN_EMAIL), {
          name: ADMIN_NAME,
          email: ADMIN_EMAIL,
          role: 'admin',
          userId: userId,
          createdAt: new Date().toISOString(),
        });
        
        console.log('✅ Admin user created successfully!');
        console.log(`   Email: ${ADMIN_EMAIL}`);
        console.log(`   Password: ${ADMIN_PASSWORD}`);
      } catch (authError) {
        // If user already exists in Auth but not in Firestore
        if (authError.code === 'auth/email-already-in-use') {
          console.log('Admin user already exists in Auth, updating Firestore...');
          
          // Create the Firestore document
          await setDoc(doc(db, 'users', ADMIN_EMAIL), {
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            role: 'admin',
            createdAt: new Date().toISOString(),
          });
          
          console.log('✅ Admin Firestore document updated!');
        } else {
          console.error('Error creating admin user:', authError);
        }
      }
    } else {
      console.log('✅ Admin user already exists');
    }
  } catch (error) {
    console.error('Error in admin setup:', error);
  }
}
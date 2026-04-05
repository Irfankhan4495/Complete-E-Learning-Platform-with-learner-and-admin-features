'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, db } from '@/lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { setupAdminUser } from '@/lib/adminSetup';
import { addSampleCourses, addSampleProviders } from '@/lib/sampleData';

// Define the extended user type
export interface AppUser extends FirebaseUser {
  role?: string;
  name?: string;
  age?: number;
  address?: string;
  phone?: string;
  createdAt?: string;
}

// Define the Auth Context type
export interface AuthContextType {
  user: AppUser | null;
  userRole: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, userData: any) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

// Create context with undefined default value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook with error checking
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider component
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();

  // Run setup on app initialization
  useEffect(() => {
    const initializeApp = async () => {
      await setupAdminUser();
      await addSampleCourses();
      await addSampleProviders();
    };
    initializeApp();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch user role from Firestore - try UID first, then email
          let userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          
          if (!userDoc.exists() && firebaseUser.email) {
            userDoc = await getDoc(doc(db, 'users', firebaseUser.email));
          }
          
          const userData = userDoc.data();
          const enhancedUser: AppUser = {
            ...firebaseUser,
            role: userData?.role || 'learner',
            name: userData?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '',
            age: userData?.age,
            address: userData?.address,
            phone: userData?.phone,
            createdAt: userData?.createdAt
          };
          setUser(enhancedUser);
          setUserRole(userData?.role || 'learner');
        } catch (error) {
          console.error('Error fetching user data:', error);
          setUser(firebaseUser as AppUser);
          setUserRole('learner');
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      // Fetch user role
      let userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists() && email) {
        userDoc = await getDoc(doc(db, 'users', email));
      }
      
      const userData = userDoc.data();
      const role = userData?.role || 'learner';
      const name = userData?.name || email.split('@')[0];
      
      toast.success(`Welcome back, ${name}!`);
      
      if (role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
      
      return { success: true };
    } catch (error: any) {
      toast.error(error.message);
      return { success: false, error: error.message };
    }
  };

  const register = async (email: string, password: string, userData: any) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Save user data to Firestore with both UID and email
      const userDocData = {
        ...userData,
        email,
        role: 'learner',
        createdAt: new Date().toISOString(),
        userId: result.user.uid,
      };
      
      await setDoc(doc(db, 'users', result.user.uid), userDocData);
      await setDoc(doc(db, 'users', email), userDocData);
      
      toast.success('Registration successful! Please login.');
      router.push('/login');
      return { success: true };
    } catch (error: any) {
      toast.error(error.message);
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully');
      router.push('/');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const value: AuthContextType = {
    user,
    userRole,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
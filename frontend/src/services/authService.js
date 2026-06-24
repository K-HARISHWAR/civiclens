import { auth } from './firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

const DEMO_CITIZEN = {
  uid: 'demo-citizen-123',
  email: 'citizen@demo.com',
  displayName: 'Demo Citizen',
  role: 'citizen'
};

const DEMO_ADMIN = {
  uid: 'demo-admin-456',
  email: 'admin@demo.com',
  displayName: 'Demo Admin',
  role: 'admin'
};

class AuthService {
  constructor() {
    this.useDemoMode = !auth;
  }

  async login(email, password) {
    if (this.useDemoMode) {
      if (email === DEMO_ADMIN.email) return this.setDemoUser(DEMO_ADMIN);
      return this.setDemoUser(DEMO_CITIZEN);
    }
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    // For MVP, we assume role based on email domain or just default to citizen
    const role = email.includes('admin') ? 'admin' : 'citizen';
    localStorage.setItem('userRole', role);
    return userCredential.user;
  }

  async register(name, email, password, role = 'citizen') {
    if (this.useDemoMode) {
      const newUser = { uid: Date.now().toString(), email, displayName: name, role };
      return this.setDemoUser(newUser);
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    localStorage.setItem('userRole', role);
    return userCredential.user;
  }

  async logout() {
    if (this.useDemoMode || localStorage.getItem('demoUser')) {
      localStorage.removeItem('demoUser');
      localStorage.removeItem('userRole');
      window.dispatchEvent(new Event('authStateChanged'));
      return;
    }
    localStorage.removeItem('userRole');
    return signOut(auth);
  }

  demoLoginCitizen() {
    return this.setDemoUser(DEMO_CITIZEN);
  }

  demoLoginAdmin() {
    return this.setDemoUser(DEMO_ADMIN);
  }

  setDemoUser(user) {
    localStorage.setItem('demoUser', JSON.stringify(user));
    localStorage.setItem('userRole', user.role);
    window.dispatchEvent(new Event('authStateChanged'));
    return user;
  }

  getCurrentUser() {
    const demoUser = localStorage.getItem('demoUser');
    if (demoUser) return JSON.parse(demoUser);
    return auth?.currentUser;
  }

  getUserRole() {
    return localStorage.getItem('userRole') || 'citizen';
  }

  onAuthStateChanged(callback) {
    if (this.useDemoMode) {
      const checkAuth = () => callback(this.getCurrentUser());
      window.addEventListener('authStateChanged', checkAuth);
      checkAuth();
      return () => window.removeEventListener('authStateChanged', checkAuth);
    }
    
    // Listen to real auth, but also handle demo override
    return onAuthStateChanged(auth, (user) => {
      const demoUser = localStorage.getItem('demoUser');
      if (demoUser) {
        callback(JSON.parse(demoUser));
      } else {
        callback(user);
      }
    });
  }
}

export const authService = new AuthService();

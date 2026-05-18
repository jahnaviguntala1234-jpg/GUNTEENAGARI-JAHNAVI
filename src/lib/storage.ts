import { v4 as uuidv4 } from 'uuid';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export const handleFirestoreError = (error: any, operation: OperationType, path: string) => {
  console.error(`Mock Storage Error [${operation}] at ${path}:`, error);
};

// Types mimic Firebase/Firestore structure
export interface MockUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export class MockAuth {
  private user: MockUser | null = null;
  private listeners: ((user: MockUser | null) => void)[] = [];

  constructor() {
    const savedUser = localStorage.getItem('mock_auth_user');
    if (savedUser) {
      this.user = JSON.parse(savedUser);
    }
  }

  get currentUser() {
    return this.user;
  }

  onAuthStateChanged(callback: (user: MockUser | null) => void) {
    this.listeners.push(callback);
    callback(this.user);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  async signInWithPopup() {
    // Mocking social login
    const mockUser: MockUser = {
      uid: 'demo-user-' + Math.random().toString(36).substr(2, 9),
      email: 'demo@edupredict.com',
      displayName: 'Demo Student',
    };
    this.user = mockUser;
    localStorage.setItem('mock_auth_user', JSON.stringify(mockUser));
    this.notify();
    return { user: mockUser };
  }

  async loginAsTeacher() {
    const mockUser: MockUser = {
      uid: 'teacher-' + Math.random().toString(36).substr(2, 9),
      email: 'teacher@edupredict.com',
      displayName: 'Prof. Anderson',
    };
    this.user = mockUser;
    localStorage.setItem('mock_auth_user', JSON.stringify(mockUser));
    this.notify();
    return { user: mockUser };
  }

  async signInWithEmailAndPassword(email: string, pass: string) {
    if (email === 'jahnaviguntala1234@gmail.com' && pass === 'jaanu2006') {
      const mockUser: MockUser = {
        uid: 'faculty-user-1',
        email: email,
        displayName: 'Jahnavi Guntala',
      };
      this.user = mockUser;
      localStorage.setItem('mock_auth_user', JSON.stringify(mockUser));
      this.notify();
      return { user: mockUser };
    } else {
      // Allow others to login as student
      const mockUser: MockUser = {
        uid: 'student-' + btoa(email).substring(0, 10).replace(/[^a-zA-Z0-9]/g, '') + Math.random().toString(36).substr(2, 5),
        email: email,
        displayName: email.split('@')[0],
      };
      this.user = mockUser;
      localStorage.setItem('mock_auth_user', JSON.stringify(mockUser));
      this.notify();
      return { user: mockUser };
    }
  }

  async signOut() {
    this.user = null;
    localStorage.removeItem('mock_auth_user');
    this.notify();
  }

  private notify() {
    this.listeners.forEach(l => l(this.user));
  }
}

export const auth = new MockAuth();

// Mock Firestore
class MockDB {
  getCollection(collName: string): any[] {
    const data = localStorage.getItem(`mock_db_${collName}`);
    return data ? JSON.parse(data) : [];
  }

  saveCollection(collName: string, data: any[]) {
    localStorage.setItem(`mock_db_${collName}`, JSON.stringify(data));
  }

  async addDoc(collName: string, docData: any) {
    const collection = this.getCollection(collName);
    const newDoc = { id: uuidv4(), ...docData, createdAt: new Date().toISOString() };
    collection.push(newDoc);
    this.saveCollection(collName, collection);
    this.notify(collName);
    return { id: newDoc.id };
  }

  async setDoc(collName: string, id: string, docData: any) {
    const collection = this.getCollection(collName);
    const index = collection.findIndex(d => d.id === id || d.userId === id);
    if (index > -1) {
      collection[index] = { ...collection[index], ...docData };
    } else {
      collection.push({ id, ...docData });
    }
    this.saveCollection(collName, collection);
    this.notify(collName);
  }

  async getDoc(collName: string, id: string) {
    const collection = this.getCollection(collName);
    return collection.find(d => d.id === id || d.userId === id);
  }

  async deleteDoc(collName: string, id: string) {
    const collection = this.getCollection(collName);
    const newCollection = collection.filter(d => d.id !== id);
    this.saveCollection(collName, newCollection);
    this.notify(collName);
  }

  onSnapshot(collName: string, callback: (data: any[]) => void, filters?: (item: any) => boolean) {
    const update = () => {
      let data = this.getCollection(collName);
      if (filters) data = data.filter(filters);
      callback(data);
    };
    
    update();
    const eventName = `mock_db_update_${collName}`;
    window.addEventListener(eventName, update);
    return () => window.removeEventListener(eventName, update);
  }

  private notify(collName: string) {
    window.dispatchEvent(new CustomEvent(`mock_db_update_${collName}`));
  }
}

export const db = new MockDB();

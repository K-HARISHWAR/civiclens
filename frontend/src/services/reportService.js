import { db, storage } from './firebase';
import { 
  collection, addDoc, getDocs, doc, updateDoc, 
  query, orderBy, where, serverTimestamp, getDoc 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

class ReportService {
  constructor() {
    this.useDemoMode = !db;
    this.demoReports = JSON.parse(localStorage.getItem('demoReports')) || [];
  }

  async createReport(reportData, imageFile) {
    let imageUrl = '';
    
    if (this.useDemoMode) {
      // Simulate image upload with a local object URL or a placeholder
      imageUrl = imageFile ? URL.createObjectURL(imageFile) : 'https://via.placeholder.com/400';
      const newReport = {
        ...reportData,
        id: Date.now().toString(),
        imageUrl,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.demoReports.push(newReport);
      this.saveDemoReports();
      return newReport.id;
    }

    if (imageFile && storage) {
      const storageRef = ref(storage, `reports/${Date.now()}_${imageFile.name}`);
      const snapshot = await uploadBytes(storageRef, imageFile);
      imageUrl = await getDownloadURL(snapshot.ref);
    }

    const reportRef = await addDoc(collection(db, 'reports'), {
      ...reportData,
      imageUrl,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return reportRef.id;
  }

  async getAllReports() {
    if (this.useDemoMode) {
      return [...this.demoReports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  async getReportsByUser(userId) {
    if (this.useDemoMode) {
      return this.demoReports.filter(r => r.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const q = query(collection(db, 'reports'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  async getReportById(id) {
    if (this.useDemoMode) {
      return this.demoReports.find(r => r.id === id);
    }

    const docRef = doc(db, 'reports', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  }

  async updateReportStatus(id, newStatus) {
    if (this.useDemoMode) {
      const report = this.demoReports.find(r => r.id === id);
      if (report) {
        report.status = newStatus;
        report.updatedAt = new Date().toISOString();
        this.saveDemoReports();
      }
      return;
    }

    const docRef = doc(db, 'reports', id);
    await updateDoc(docRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
  }

  async upvoteReport(id, userId) {
    if (this.useDemoMode) {
      const report = this.demoReports.find(r => r.id === id);
      if (report && !report.verifiedBy.includes(userId)) {
        report.upvotes += 1;
        report.verifiedBy.push(userId);
        if (report.upvotes >= 3 && report.status === 'Reported') {
          report.status = 'Verified';
        }
        this.saveDemoReports();
      }
      return;
    }

    const docRef = doc(db, 'reports', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      if (!data.verifiedBy.includes(userId)) {
        const newUpvotes = (data.upvotes || 0) + 1;
        const newVerifiedBy = [...(data.verifiedBy || []), userId];
        let newStatus = data.status;
        if (newUpvotes >= 3 && data.status === 'Reported') {
          newStatus = 'Verified';
        }
        await updateDoc(docRef, {
          upvotes: newUpvotes,
          verifiedBy: newVerifiedBy,
          status: newStatus
        });
      }
    }
  }

  saveDemoReports() {
    localStorage.setItem('demoReports', JSON.stringify(this.demoReports));
  }

  seedDemoData() {
    if (this.useDemoMode && this.demoReports.length === 0) {
      const seedData = [
        {
          id: 'seed-1', userId: 'demo-citizen-123', userName: 'Demo Citizen',
          imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7',
          category: 'Pothole', severity: 'High', description: 'Large pothole causing traffic slowdown.',
          recommendedDepartment: 'Road Maintenance', citizenSafetyTip: 'Drive slowly and avoid the left lane.',
          latitude: 40.7128, longitude: -74.0060, address: 'Main St & 1st Ave',
          status: 'Reported', upvotes: 0, verifiedBy: [],
          createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 'seed-2', userId: 'demo-citizen-123', userName: 'Demo Citizen',
          imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b',
          category: 'Waste Management', severity: 'Medium', description: 'Uncollected garbage blocking sidewalk.',
          recommendedDepartment: 'Waste Management', citizenSafetyTip: 'Walk on the opposite side of the street.',
          latitude: 40.7138, longitude: -74.0050, address: 'Park Ave & 2nd St',
          status: 'Verified', upvotes: 3, verifiedBy: ['user1', 'user2', 'user3'],
          createdAt: new Date(Date.now() - 172800000).toISOString(), updatedAt: new Date(Date.now() - 172800000).toISOString()
        }
      ];
      this.demoReports = seedData;
      this.saveDemoReports();
    }
  }
}

export const reportService = new ReportService();
// Auto seed demo data if in demo mode
reportService.seedDemoData();

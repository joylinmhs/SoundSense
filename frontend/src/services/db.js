import { collection, addDoc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from './firebase';

export const saveTestResult = async (userId, resultData) => {
  try {
    const docRef = await addDoc(collection(db, 'tests'), {
      userId,
      date: new Date().toISOString(),
      ...resultData
    });
    return docRef.id;
  } catch (e) {
    console.error("Error adding document: ", e);
    throw e;
  }
};

export const getUserResults = async (userId) => {
  try {
    const q = query(
      collection(db, 'tests'), 
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Error getting documents: ", e);
    return [];
  }
};

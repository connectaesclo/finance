import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/auth';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  date: any;
  userId: string;
  isFixed?: boolean;
  isRecurring?: boolean;
}

export const useTransactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching transactions:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'userId' | 'date'> & { date?: Date }) => {
    if (!user) return;

    try {
      await addDoc(collection(db, 'transactions'), {
        ...tx,
        userId: user.uid,
        date: tx.date ? Timestamp.fromDate(tx.date) : serverTimestamp(),
        isFixed: tx.isFixed ?? false,
        isRecurring: tx.isRecurring ?? false,
      });
    } catch (error) {
      console.error("Error adding transaction:", error);
      throw error;
    }
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'transactions', id);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error("Error updating transaction:", error);
      throw error;
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'transactions', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Error deleting transaction:", error);
      throw error;
    }
  };

  return { transactions, loading, addTransaction, updateTransaction, deleteTransaction };
};

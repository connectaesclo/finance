import { useState, useEffect, useMemo } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc,
  Timestamp,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/auth';

export type Loan = {
  id: string;
  userId: string;
  name: string;
  category: string;
  totalAmount: number;
  remainingAmount: number;
  emiAmount: number;
  dueDate: any; // Can be Date or Firestore Timestamp
  interestRate: number;
  tenureMonths: number;
  paidMonths: number;
  missedPayments: number;
  createdAt?: any;
};

export const useLoans = () => {
  const { user } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoans([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'loans'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loanData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Loan[];
      setLoans(loanData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching loans:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addLoan = async (loan: Omit<Loan, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'loans'), {
        ...loan,
        userId: user.uid,
        createdAt: serverTimestamp(),
        // Ensure dueDate is a Timestamp if passed as Date
        dueDate: loan.dueDate instanceof Date ? Timestamp.fromDate(loan.dueDate) : loan.dueDate
      });
    } catch (error) {
      console.error("Error adding loan:", error);
      throw error;
    }
  };

  const deleteLoan = async (loanId: string) => {
    try {
      await deleteDoc(doc(db, 'loans', loanId));
    } catch (error) {
      console.error("Error deleting loan:", error);
      throw error;
    }
  };

  const updateLoan = async (loanId: string, updates: Partial<Loan>) => {
    try {
      await updateDoc(doc(db, 'loans', loanId), updates);
    } catch (error) {
      console.error("Error updating loan:", error);
      throw error;
    }
  };

  const stats = useMemo(() => {
    const activeLoans = loans.filter(l => (l.remainingAmount || 0) > 0);
    const settledLoans = loans.filter(l => (l.remainingAmount || 0) <= 0);

    const totalDebt = activeLoans.reduce((acc, loan) => acc + (loan.remainingAmount || 0), 0);
    const totalMonthlyEMI = activeLoans.reduce((acc, loan) => acc + (loan.emiAmount || 0), 0);
    const totalMissedPayments = loans.reduce((acc, loan) => acc + (loan.missedPayments || 0), 0);
    
    const sortedActiveLoans = [...activeLoans].sort((a, b) => {
      const dateA = a.dueDate?.toDate ? a.dueDate.toDate() : new Date(a.dueDate);
      const dateB = b.dueDate?.toDate ? b.dueDate.toDate() : new Date(b.dueDate);
      return dateA.getTime() - dateB.getTime();
    });

    const nextPaymentDate = sortedActiveLoans[0] ? (sortedActiveLoans[0].dueDate?.toDate ? sortedActiveLoans[0].dueDate.toDate() : new Date(sortedActiveLoans[0].dueDate)) : null;

    return {
      activeLoans,
      settledLoans,
      totalDebt,
      totalMonthlyEMI,
      totalMissedPayments,
      nextPaymentDate,
      loanCount: activeLoans.length,
    };
  }, [loans]);

  return {
    loans, // Original list for compatibility
    loading,
    addLoan,
    deleteLoan,
    updateLoan,
    ...stats,
  };
};


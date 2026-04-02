"use client"

import { useState, useMemo, useEffect } from 'react';
import { Transaction, UserRole, FinancialSummary } from '@/lib/types';

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', date: '2024-03-01', description: 'Monthly Salary', amount: 5000, category: 'Salary', type: 'income' },
  { id: '2', date: '2024-03-05', description: 'Grocery Store', amount: 150, category: 'Groceries', type: 'expense' },
  { id: '3', date: '2024-03-07', description: 'Rent Payment', amount: 1200, category: 'Rent', type: 'expense' },
  { id: '4', date: '2024-03-10', description: 'Netflix Subscription', amount: 20, category: 'Entertainment', type: 'expense' },
  { id: '5', date: '2024-03-12', description: 'Freelance Gig', amount: 800, category: 'Income', type: 'income' },
  { id: '6', date: '2024-03-15', description: 'Electric Bill', amount: 95, category: 'Utilities', type: 'expense' },
  { id: '7', date: '2024-03-18', description: 'Gas Station', amount: 60, category: 'Transportation', type: 'expense' },
  { id: '8', date: '2024-03-20', description: 'Restaurant Dinner', amount: 85, category: 'Dining Out', type: 'expense' },
  { id: '9', date: '2024-03-22', description: 'Online Shopping', amount: 120, category: 'Shopping', type: 'expense' },
  { id: '10', date: '2024-03-25', description: 'Gym Membership', amount: 50, category: 'Healthcare', type: 'expense' },
  { id: '11', date: '2024-02-25', description: 'Previous Month Salary', amount: 5000, category: 'Salary', type: 'income' },
  { id: '12', date: '2024-02-26', description: 'Previous Month Rent', amount: 1200, category: 'Rent', type: 'expense' },
];

export function useFinanceData() {
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [role, setRole] = useState<UserRole>('Admin');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('zenfin_transactions');
    if (saved) {
      setTransactions(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('zenfin_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             t.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = filterType === 'all' || t.type === filterType;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchQuery, filterType]);

  const summary = useMemo((): FinancialSummary => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses
    };
  }, [transactions]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    if (role !== 'Admin') return;
    const newTransaction = { ...transaction, id: Math.random().toString(36).substr(2, 9) };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const editTransaction = (id: string, updated: Partial<Transaction>) => {
    if (role !== 'Admin') return;
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updated } : t));
  };

  const deleteTransaction = (id: string) => {
    if (role !== 'Admin') return;
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return {
    transactions,
    filteredTransactions,
    summary,
    role,
    setRole,
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType,
    addTransaction,
    editTransaction,
    deleteTransaction,
  };
}

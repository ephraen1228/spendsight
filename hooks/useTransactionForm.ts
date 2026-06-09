'use client';

import { useState, useCallback, useEffect } from 'react';
import type { TransactionWithCategory } from '@/lib/transforms';

interface FormState {
  type: 'income' | 'expense';
  amount: string;
  description: string;
  category_id: string;
  account_id: string;
  date: string;
}

interface FormErrors {
  amount?: string;
  description?: string;
  account_id?: string;
  date?: string;
}

export function useTransactionForm(transaction?: TransactionWithCategory | null) {
  const isEditing = !!transaction;

  const [form, setForm] = useState<FormState>({
    type: transaction?.type ?? 'expense',
    amount: transaction ? String(transaction.amount) : '',
    description: transaction?.description ?? '',
    category_id: transaction?.category_id ?? '',
    account_id: transaction?.account_id ?? '',
    date: transaction?.date ?? new Date().toISOString().slice(0, 10),
  });

  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (transaction) {
      setForm({
        type: transaction.type,
        amount: String(transaction.amount),
        description: transaction.description,
        category_id: transaction.category_id ?? '',
        account_id: transaction.account_id ?? '',
        date: transaction.date,
      });
      setErrors({});
    }
  }, [transaction]);

  const initial = isEditing
    ? {
        type: transaction.type,
        amount: String(transaction.amount),
        description: transaction.description,
        category_id: transaction.category_id ?? '',
        account_id: transaction.account_id ?? '',
        date: transaction.date,
      }
    : null;

  const isDirty = initial
    ? form.type !== initial.type ||
      form.amount !== initial.amount ||
      form.description !== initial.description ||
      form.category_id !== initial.category_id ||
      form.account_id !== initial.account_id ||
      form.date !== initial.date
    : form.amount !== '' || form.description !== '' || form.category_id !== '' || form.account_id !== '';

  const setField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};
    const amount = parseFloat(form.amount);
    if (!form.amount || isNaN(amount) || amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!form.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!form.account_id) {
      newErrors.account_id = 'Please select an account';
    }
    if (!form.date) {
      newErrors.date = 'Date is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const reset = useCallback(() => {
    setForm({
      type: 'expense',
      amount: '',
      description: '',
      category_id: '',
      account_id: '',
      date: new Date().toISOString().slice(0, 10),
    });
    setErrors({});
  }, []);

  return { form, errors, isDirty, isEditing, setField, validate, reset };
}

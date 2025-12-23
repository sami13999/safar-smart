// services/expense.service.ts
import { Expense, Traveler, Settlement } from '../types';

// Mock Data
const MOCK_USER: Traveler = { id: 1, username: 'Sami Ullah', email: 'sami@example.com' };
const MOCK_FRIEND: Traveler = { id: 2, username: 'Afridi', email: 'afridi@example.com' };

let MOCK_EXPENSES: Expense[] = [
  {
    id: 101,
    description: 'Hotel Booking',
    amount: 15000,
    currency: 'PKR',
    paid_by: MOCK_USER,
    participants: [MOCK_USER, MOCK_FRIEND],
    date: '2025-11-10',
  },
  {
    id: 102,
    description: 'Dinner at Monal',
    amount: 5000,
    currency: 'PKR',
    paid_by: MOCK_FRIEND,
    participants: [MOCK_USER, MOCK_FRIEND],
    date: '2025-11-11',
  }
];

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export const expenseService = {
  // Get expenses for a trip
  async getExpenses(tripId: number): Promise<Expense[]> {
    await sleep(500);
    return [...MOCK_EXPENSES]; // Return copy
  },

  // Log a new expense
  async addExpense(tripId: number, data: any): Promise<Expense> {
    await sleep(800);
    const newExpense: Expense = {
      id: Math.floor(Math.random() * 10000),
      description: data.description,
      amount: parseFloat(data.amount),
      currency: 'PKR',
      paid_by: MOCK_USER, // Assume current user paid for now
      participants: [MOCK_USER, MOCK_FRIEND], // Split with everyone
      date: new Date().toISOString().split('T')[0],
    };
    MOCK_EXPENSES.unshift(newExpense);
    return newExpense;
  },

  // Calculate Settlement (Who owes who)
  async getSettlement(tripId: number): Promise<Settlement[]> {
    await sleep(500);
    // Simple Logic: Total / 2. 
    // Total Spent: 20000. Per person: 10000.
    // Sami paid 15000 (Owed 5000). Afridi paid 5000 (Owes 5000).
    // Result: Afridi pays Sami 5000.
    
    return [
      {
        payer: MOCK_FRIEND,
        payee: MOCK_USER,
        amount: 5000,
        currency: 'PKR'
      }
    ];
  }
};
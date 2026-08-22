'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  ShieldAlert, 
  Activity, 
  Plus, 
  Trash2, 
  Settings as SettingsIcon, 
  Bot, 
  FileSpreadsheet, 
  PlusCircle, 
  X, 
  Info,
  ChevronRight,
  Send,
  HelpCircle,
  AlertTriangle,
  RotateCcw,
  CreditCard,
  ShieldCheck,
  FileCode
} from 'lucide-react';
import { Transaction, FinancialGoal, Settings, Account, RecurringCommitment } from '@/lib/db';

export default function Dashboard() {
  // Database States
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [settings, setSettings] = useState<Settings>({
    monthlyIncome: 4500,
    fixedExpenses: 2200,
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3',
    currency: '$',
    onboarded: true,
  });
  
  // Loading & UI States
  const [loading, setLoading] = useState(true);
  const [activeTxTab, setActiveTxTab] = useState<'list' | 'add' | 'csv' | 'sync' | 'commitments'>('list');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState<'auto' | 'single' | 'csv'>('csv');
  const [selectedTxIds, setSelectedTxIds] = useState<string[]>([]);
  const [filterAccountId, setFilterAccountId] = useState<string>('all');
  const [filterPaymentMode, setFilterPaymentMode] = useState<'all' | 'digital' | 'cash'>('all');
  const [importAccountId, setImportAccountId] = useState<string>('');
  const [bulkAccountCsv, setBulkAccountCsv] = useState('');
  const [bulkAccountStatus, setBulkAccountStatus] = useState<{ success?: boolean; message?: string }>({});

  const [recurring, setRecurring] = useState<RecurringCommitment[]>([]);
  const [newRecurring, setNewRecurring] = useState({
    name: '',
    amount: '',
    dayOfMonth: '5',
    type: 'sip' as 'sip' | 'emi' | 'rent' | 'insurance' | 'subscription',
    accountId: '',
    isActive: true
  });

  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  // Collapsible Dashboard Sections
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [inflowOutflowOpen, setInflowOutflowOpen] = useState(true);
  const [savingGoalsOpen, setSavingGoalsOpen] = useState(true);
  const [billsShareOpen, setBillsShareOpen] = useState(true);
  const [checklistOpen, setChecklistOpen] = useState(true);
  const [syncInstructionsOpen, setSyncInstructionsOpen] = useState(true);
  const [medicalOpen, setMedicalOpen] = useState(true);

  // Onboarding Wizard States
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState({
    currency: '₹',
    monthlyIncome: '4500',
    fixedExpenses: '2200',
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3',
    accountName: 'Primary Checking',
    accountInstitution: 'Chase',
    accountType: 'checking' as 'checking' | 'savings' | 'credit_card',
    accountBalance: '5000'
  });
  
  // Simulator States
  const [simExpense, setSimExpense] = useState<number>(0);
  
  // Tour Walkthrough States
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  
  // AI Advisor States
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'ai'; content: string; provider?: string }>>([
    {
      role: 'ai',
      content: "Yo! ✋ I'm your private finance bro. I'm here to help you track your cash, smash your savings targets, and keep your spending speeds safe on this machine. Ask me anything about your finances, or try clicking one of the quick shortcuts below!",
      provider: 'offline'
    }
  ]);
  
  // Forms States
  const [newTx, setNewTx] = useState({
    title: '',
    category: 'Discretionary',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    date: new Date().toISOString().split('T')[0],
    accountId: '',
    paymentMode: 'digital' as 'digital' | 'cash'
  });

  const [newAccount, setNewAccount] = useState({
    name: '',
    institution: '',
    type: 'checking' as 'checking' | 'savings' | 'credit_card' | 'stock' | 'dmat' | 'gold' | 'fd' | 'epf_ppf',
    currentBalance: '',
    username: '',
    password: ''
  });
  
  const [newGoal, setNewGoal] = useState({
    id: '',
    name: '',
    targetAmount: '',
    currentAmount: '',
    targetDate: new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0],
    priority: 2 as 1 | 2 | 3
  });
  
  const [csvText, setCsvText] = useState('');
  const [csvStatus, setCsvStatus] = useState<{ success?: boolean; message?: string }>({});

  const [dbInspectorOpen, setDbInspectorOpen] = useState(false);
  const [dbSearchQuery, setDbSearchQuery] = useState('');

  // ----------------------------------------------------
  // DATA FETCHING & SYNCHRONIZATION
  // ----------------------------------------------------
  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch settings
      const settingsRes = await fetch('/api/settings');
      const settingsData = await settingsRes.json();
      let currentSettings = null;
      if (settingsData.success) {
        setSettings(settingsData.settings);
        currentSettings = settingsData.settings;
      }
      
      // Fetch transactions
      const txRes = await fetch('/api/transactions');
      const txData = await txRes.json();
      if (txData.success) {
        setTransactions(txData.transactions);
      }
      
      // Fetch goals
      const goalsRes = await fetch('/api/goals');
      const goalsData = await goalsRes.json();
      if (goalsData.success) {
        setGoals(goalsData.goals);
      }

      // Fetch accounts
      const accountsRes = await fetch('/api/accounts');
      const accountsData = await accountsRes.json();
      if (accountsData.success) {
        setAccounts(accountsData.accounts);
      }

      // Fetch recurring commitments
      const recurringRes = await fetch('/api/recurring');
      const recurringData = await recurringRes.json();
      if (recurringData.success) {
        setRecurring(recurringData.recurring);
      }

      // Trigger tour if they haven't completed it yet (and aren't currently onboarding)
      if (currentSettings?.onboarded !== false && !localStorage.getItem('afloat_tour_completed')) {
        setShowTour(true);
        setTourStep(0);
      }
    } catch (err) {
      console.error('Failed to sync local data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (showTour && tourStep === 2) {
      setAiDrawerOpen(true);
    } else if (showTour && tourStep !== 2) {
      setAiDrawerOpen(false);
    }
  }, [showTour, tourStep]);

  // Close modals on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
        setGoalModalOpen(false);
        setAccountModalOpen(false);
        setShowTour(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ----------------------------------------------------
  // BUSINESS ENGINE (Calculated Metrics)
  // ----------------------------------------------------
  
  // 1. Current liquid balance (Net Worth) - includes baseline balances of all accounts + running transactions
  const accountBalancesSum = accounts.reduce((sum, a) => sum + a.currentBalance, 0);
  const ledgerBalance = transactions.reduce((sum, tx) => {
    return sum + (tx.type === 'income' ? tx.amount : -tx.amount);
  }, 0);
  const balance = accountBalancesSum + ledgerBalance;
  
  // 2. Average discretionary spending in the last 30 days
  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);
  
  const recentDiscretionaryExpenses = transactions
    .filter(tx => tx.type === 'expense' && new Date(tx.date) >= thirtyDaysAgo && tx.category !== 'Rent')
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  // 3. Monthly burn rate = Fixed expenses + Recent discretionary
  const burnRate = Math.max(500, settings.fixedExpenses + recentDiscretionaryExpenses);
  
  // 4. Monthly Savings Rate = Income Settings - Burn Rate
  const monthlySavingsRate = settings.monthlyIncome - burnRate;
  
  // 5. Runway months = Balance / Burn Rate
  const runwayMonths = burnRate > 0 ? Math.max(0, balance / burnRate) : 999;

  // Filter transactions visible inside table
  const visibleTransactions = transactions.filter(tx => {
    // Account Filter
    let matchAccount = true;
    if (filterAccountId === 'unlinked') matchAccount = !tx.accountId;
    else if (filterAccountId !== 'all') matchAccount = tx.accountId === filterAccountId;

    // Payment Mode Filter
    let matchPaymentMode = true;
    if (filterPaymentMode !== 'all') {
      const mode = tx.paymentMode || 'digital';
      matchPaymentMode = mode === filterPaymentMode;
    }

    return matchAccount && matchPaymentMode;
  });
  
  // 6. Bankruptcy / Depletion Risk level
  let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
  let riskColor = 'healthy';
  let riskExplanation = '';
  
  if (balance <= 0) {
    riskLevel = 'critical';
    riskColor = 'danger';
    riskExplanation = 'Account is empty or overdrawn. Severe bankruptcy risk!';
  } else if (runwayMonths < 1.0) {
    riskLevel = 'high';
    riskColor = 'danger';
    riskExplanation = 'Runway is under 1 month. At high risk of immediate depletion.';
  } else if (runwayMonths < 3.0 || monthlySavingsRate < 0) {
    riskLevel = 'medium';
    riskColor = 'warning';
    riskExplanation = 'Runway under 3 months or net-negative savings. Reduce spending.';
  } else {
    riskLevel = 'low';
    riskColor = 'healthy';
    riskExplanation = 'Comfortable savings cushion and positive runway trajectory.';
  }

  // 7. Goal projections
  const goalsWithStatus = goals.map(goal => {
    const targetDate = new Date(goal.targetDate);
    const diffTime = Math.max(0, targetDate.getTime() - now.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const monthsRemaining = Math.max(0.1, diffDays / 30.44);
    
    const needed = Math.max(0, goal.targetAmount - goal.currentAmount);
    const requiredPerMonth = needed / monthsRemaining;
    
    // Check if current savings rate matches/exceeds requirement
    const isOntrack = monthlySavingsRate >= requiredPerMonth;
    
    return {
      ...goal,
      monthsRemaining,
      requiredPerMonth,
      isOntrack,
      percent: Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
    };
  });
  
  const totalMonthlyGoalSavingsRequired = goalsWithStatus.reduce((sum, g) => sum + g.requiredPerMonth, 0);
  const goalsOntrackCount = goalsWithStatus.filter(g => g.isOntrack).length;
  const goalsLaggingCount = goals.length - goalsOntrackCount;

  // ----------------------------------------------------
  // SIMULATOR IMPACTS (Computed Locally for 60 FPS slider response)
  // ----------------------------------------------------
  const simulatedBalance = balance - simExpense;
  const simulatedRunway = burnRate > 0 ? Math.max(0, simulatedBalance / burnRate) : 0;
  
  let simulatedRisk: 'low' | 'medium' | 'high' | 'critical' = 'low';
  let simulatedRiskColor = 'healthy';
  
  if (simulatedBalance <= 0) {
    simulatedRisk = 'critical';
    simulatedRiskColor = 'danger';
  } else if (simulatedRunway < 1.0) {
    simulatedRisk = 'high';
    simulatedRiskColor = 'danger';
  } else if (simulatedRunway < 3.0) {
    simulatedRisk = 'medium';
    simulatedRiskColor = 'warning';
  } else {
    simulatedRisk = 'low';
    simulatedRiskColor = 'healthy';
  }
  
  const simulatorGoalImpacts = goalsWithStatus.map(goal => {
    // If we spend this amount, how does it affect goal scheduling?
    // Let's assume we take the money directly out of this goal's potential budget
    const percentOfGoal = (simExpense / goal.targetAmount) * 100;
    
    // If user's savings rate is positive, we calculate how many days of savings this purchase delays them
    const delayDays = monthlySavingsRate > 0 ? Math.round((simExpense / monthlySavingsRate) * 30.44) : 0;
    
    return {
      name: goal.name,
      percentOfGoal,
      delayDays
    };
  }).filter(imp => imp.percentOfGoal >= 1.0 || imp.delayDays > 0);

  // ----------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------
  
  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        setSettingsOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add Transaction
  const handleAddTx = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTx),
      });
      const data = await res.json();
      if (data.success) {
        setTransactions([data.transaction, ...transactions]);
        setNewTx({
          title: '',
          category: 'Discretionary',
          amount: '',
          type: 'expense',
          date: new Date().toISOString().split('T')[0],
          accountId: '',
          paymentMode: 'digital'
        });
        setActiveTxTab('list');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Transaction
  const handleDeleteTx = async (id: string) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;
    try {
      const res = await fetch(`/api/transactions?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setTransactions(transactions.filter(tx => tx.id !== id));
        setSelectedTxIds(prev => prev.filter(x => x !== id));
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load Indian Demo Portfolio
  const handleLoadIndianDemo = async () => {
    try {
      setLoading(true);
      
      // 1. Save settings
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthlyIncome: 120000,
          fixedExpenses: 42000,
          ollamaUrl: 'http://localhost:11434',
          ollamaModel: 'llama3',
          currency: '₹',
          onboarded: true
        })
      });

      // 2. Clear current accounts
      const currentAccRes = await fetch('/api/accounts');
      const currentAccData = await currentAccRes.json();
      if (currentAccData.success) {
        for (const a of currentAccData.accounts) {
          await fetch(`/api/accounts?id=${a.id}`, { method: 'DELETE' });
        }
      }
      
      // 3. Clear current goals
      const currentGoalsRes = await fetch('/api/goals');
      const currentGoalsData = await currentGoalsRes.json();
      if (currentGoalsData.success) {
        for (const g of currentGoalsData.goals) {
          await fetch(`/api/goals?id=${g.id}`, { method: 'DELETE' });
        }
      }
      
      // 4. Clear current transactions
      const currentTxRes = await fetch('/api/transactions');
      const currentTxData = await currentTxRes.json();
      if (currentTxData.success) {
        for (const t of currentTxData.transactions) {
          await fetch(`/api/transactions?id=${t.id}`, { method: 'DELETE' });
        }
      }

      // Clear current recurring commitments
      const currentRecRes = await fetch('/api/recurring');
      const currentRecData = await currentRecRes.json();
      if (currentRecData.success) {
        for (const r of currentRecData.recurring) {
          await fetch(`/api/recurring?id=${r.id}`, { method: 'DELETE' });
        }
      }

      // 5. Seed accounts
      const mockAccounts = [
        { name: 'SBI UPI Savings Account', institution: 'SBI', type: 'savings', currentBalance: 35000 },
        { name: 'HDFC Regalia Credit Card', institution: 'HDFC', type: 'credit_card', currentBalance: -12400 },
        { name: 'Zerodha Demat Portfolio', institution: 'Zerodha', type: 'stock', currentBalance: 180000 },
        { name: 'HDFC Mutual Fund SIP', institution: 'HDFC Mutual Fund', type: 'dmat', currentBalance: 75000 },
        { name: 'SBI Fixed Deposit (FD)', institution: 'SBI', type: 'fd', currentBalance: 50000 },
        { name: 'EPF & PPF Balance', institution: 'EPF India', type: 'epf_ppf', currentBalance: 120000 },
        { name: 'Physical Cash Wallet', institution: 'Cash Register', type: 'checking', currentBalance: 8000 }
      ];

      for (const acc of mockAccounts) {
        await fetch('/api/accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(acc)
        });
      }

      // 6. Seed goals
      const mockGoals = [
        { name: 'Emergency Liquid Buffer', targetAmount: 200000, currentAmount: 35000, targetDate: '2026-12-31', priority: 1 },
        { name: 'SIP Wealth Target', targetAmount: 500000, currentAmount: 75000, targetDate: '2027-06-30', priority: 2 },
        { name: 'Sovereign Gold Bonds', targetAmount: 50000, currentAmount: 10000, targetDate: '2026-11-30', priority: 3 }
      ];

      for (const goal of mockGoals) {
        await fetch('/api/goals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(goal)
        });
      }

      // Seed recurring commitments
      const mockRecurring = [
        { name: 'HDFC MF SIP Auto-Debit', amount: 15000, dayOfMonth: 5, type: 'sip', isActive: true },
        { name: 'SBI Home Loan EMI', amount: 20000, dayOfMonth: 10, type: 'emi', isActive: true },
        { name: 'Apartment Rent Transfer', amount: 25000, dayOfMonth: 3, type: 'rent', isActive: true },
        { name: 'Vehicle Loan EMI', amount: 18000, dayOfMonth: 15, type: 'emi', isActive: true },
        { name: 'Tata Play Subscription', amount: 1200, dayOfMonth: 12, type: 'subscription', isActive: true }
      ];

      for (const rec of mockRecurring) {
        await fetch('/api/recurring', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rec)
        });
      }

      // 7. Seed transactions
      const mockTxs = [
        { title: 'Monthly Salary Credit', category: 'Salary', amount: 120000, type: 'income', date: '2026-08-01', paymentMode: 'digital' },
        { title: 'MSEB Electricity UPI', category: 'Utilities', amount: 3200, type: 'expense', date: '2026-08-02', paymentMode: 'digital' },
        { title: 'Apartment Rent Transfer', category: 'Rent', amount: 25000, type: 'expense', date: '2026-08-03', paymentMode: 'digital' },
        { title: 'HDFC MF SIP Auto-Debit', category: 'Investments', amount: 15000, type: 'expense', date: '2026-08-05', paymentMode: 'digital' },
        { title: 'Swiggy Gourmet Dinner', category: 'Dining Out', amount: 850, type: 'expense', date: '2026-08-07', paymentMode: 'digital' },
        { title: 'Local Sabzi Mandi Cash', category: 'Groceries', amount: 650, type: 'expense', date: '2026-08-10', paymentMode: 'cash' },
        { title: 'Zomato Lunch Combo', category: 'Dining Out', amount: 420, type: 'expense', date: '2026-08-12', paymentMode: 'digital' },
        { title: 'Auto Rickshaw Ride Cash', category: 'Transport', amount: 120, type: 'expense', date: '2026-08-14', paymentMode: 'cash' }
      ];

      for (const tx of mockTxs) {
        await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tx)
        });
      }

      // Refresh data
      await fetchData();
    } catch (err) {
      console.error('Error loading Indian demo portfolio:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add Recurring Commitment
  const handleAddRecurring = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecurring),
      });
      const data = await res.json();
      if (data.success) {
        setRecurring([...recurring, data.recurring]);
        setNewRecurring({
          name: '',
          amount: '',
          dayOfMonth: '5',
          type: 'sip',
          accountId: '',
          isActive: true
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Recurring Commitment
  const handleDeleteRecurring = async (id: string) => {
    if (!confirm('Are you sure you want to delete this recurring commitment?')) return;
    try {
      const res = await fetch(`/api/recurring?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setRecurring(recurring.filter(r => r.id !== id));
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Active State
  const handleToggleRecurringActive = async (item: RecurringCommitment) => {
    try {
      const res = await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        setRecurring(recurring.map(r => r.id === item.id ? data.recurring : r));
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Confirm Auto-Detected Suggestion
  const handleConfirmAutoDetected = async (suggested: Omit<RecurringCommitment, 'id'>) => {
    try {
      const res = await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(suggested),
      });
      const data = await res.json();
      if (data.success) {
        setRecurring([...recurring, data.recurring]);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle selection for bulk actions
  const handleToggleSelectTx = (id: string) => {
    setSelectedTxIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Select/Deselect all visible transactions
  const handleSelectAllTxs = () => {
    if (selectedTxIds.length === transactions.length) {
      setSelectedTxIds([]);
    } else {
      setSelectedTxIds(transactions.map(tx => tx.id));
    }
  };

  // Delete all selected transactions
  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedTxIds.length} transactions?`)) return;
    try {
      setLoading(true);
      for (const id of selectedTxIds) {
        await fetch(`/api/transactions?id=${id}`, {
          method: 'DELETE',
        });
      }
      setSelectedTxIds([]);
      fetchData();
    } catch (err) {
      console.error('Bulk delete failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // Paste CSV Import
  const handleCSVImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;
    try {
      setCsvStatus({ message: 'Uploading and parsing CSV...' });
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText, accountId: importAccountId || undefined }),
      });
      const data = await res.json();
      if (data.success) {
        setCsvStatus({ success: true, message: `Successfully imported ${data.count} transactions!` });
        setCsvText('');
        setTimeout(() => {
          setCsvStatus({});
          setActiveTxTab('list');
        }, 1500);
        fetchData();
      } else {
        setCsvStatus({ success: false, message: data.error || 'Failed to parse CSV data.' });
      }
    } catch (err) {
      setCsvStatus({ success: false, message: 'Server connection error during import.' });
    }
  };

  // Add Account
  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccount.name || !newAccount.institution) return;
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAccount),
      });
      const data = await res.json();
      if (data.success) {
        setAccounts([...accounts, data.account]);
        setNewAccount({
          name: '',
          institution: '',
          type: 'checking',
          currentBalance: '',
          username: '',
          password: ''
        });
        setAccountModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Account
  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Are you sure you want to delete this account? Registered transactions will become unlinked but NOT deleted.')) return;
    try {
      const res = await fetch(`/api/accounts?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setAccounts(accounts.filter(a => a.id !== id));
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Bulk Import Accounts from CSV
  const handleBulkAccountImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkAccountCsv.trim()) return;
    try {
      setBulkAccountStatus({ message: 'Uploading and parsing accounts CSV...' });
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText: bulkAccountCsv }),
      });
      const data = await res.json();
      if (data.success) {
        setBulkAccountStatus({ success: true, message: `Successfully imported ${data.count} accounts!` });
        setBulkAccountCsv('');
        setTimeout(() => {
          setBulkAccountStatus({});
          setAccountModalOpen(false);
        }, 1500);
        fetchData();
      } else {
        setBulkAccountStatus({ success: false, message: data.error || 'Failed to parse CSV data.' });
      }
    } catch (err) {
      setBulkAccountStatus({ success: false, message: 'Server connection error during import.' });
    }
  };

  // Save Goal (New / Edit)
  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGoal),
      });
      const data = await res.json();
      if (data.success) {
        setGoalModalOpen(false);
        setNewGoal({
          id: '',
          name: '',
          targetAmount: '',
          currentAmount: '',
          targetDate: new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0],
          priority: 2
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Edit Goal Click (Load into modal)
  const startEditGoal = (goal: FinancialGoal) => {
    setNewGoal({
      id: goal.id,
      name: goal.name,
      targetAmount: goal.targetAmount.toString(),
      currentAmount: goal.currentAmount.toString(),
      targetDate: goal.targetDate,
      priority: goal.priority
    });
    setGoalModalOpen(true);
  };

  // Delete Goal
  const handleDeleteGoal = async (id: string) => {
    if (!confirm('Are you sure you want to delete this goal?')) return;
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit AI Prompt
  const handleChatSubmit = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = customPrompt || chatInput;
    if (!promptToSend.trim()) return;
    
    // Add user bubble
    const userBubble = { role: 'user' as const, content: promptToSend };
    setChatHistory(prev => [...prev, userBubble]);
    setChatInput('');
    setChatLoading(true);
    
    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: promptToSend }),
      });
      const data = await res.json();
      if (data.success) {
        setChatHistory(prev => [...prev, { 
          role: 'ai', 
          content: data.response, 
          provider: data.provider 
        }]);
      } else {
        setChatHistory(prev => [...prev, { 
          role: 'ai', 
          content: 'Sorry, I encountered an error processing your data locally.', 
          provider: 'error' 
        }]);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { 
        role: 'ai', 
        content: 'Failed to connect to local host API routing.', 
        provider: 'error' 
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Category Colors helper
  const getCategoryClass = (category: string) => {
    switch (category) {
      case 'Rent': return 'Rent';
      case 'Salary': return 'Salary';
      case 'Groceries': return 'Groceries';
      case 'Dining Out': return 'DiningOut';
      case 'Transport': return 'Transport';
      case 'Utilities': return 'Utilities';
      default: return 'Discretionary';
    }
  };

  const bankAccounts = accounts.filter(a => a.type === 'checking' || a.type === 'savings');
  const dematAccounts = accounts.filter(a => a.type === 'stock' || a.type === 'dmat');
  const reserveAccounts = accounts.filter(a => a.type === 'fd' || a.type === 'gold' || a.type === 'epf_ppf');
  const liabilityAccounts = accounts.filter(a => a.type === 'credit_card');

  // User-friendly Monthly Cash-Flow Calculations (No complex jargon)
  const currentMonthStr = new Date().toISOString().substring(0, 7);
  const currentMonthTransactions = transactions.filter(t => t.date.substring(0, 7) === currentMonthStr);
  
  const currentMonthInflow = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0) || settings.monthlyIncome;
  
  const currentMonthOutflow = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const currentMonthRemaining = currentMonthInflow - currentMonthOutflow;

  // Client-side Medical calculations
  const medicalTransactions = transactions.filter(t => t.category === 'Medical');
  const currentMonthMedical = medicalTransactions
    .filter(t => t.date.substring(0, 7) === currentMonthStr && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const historicalMedical = medicalTransactions
    .filter(t => t.date.substring(0, 7) !== currentMonthStr && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const uniqueMonthsWithMedical = new Set(
    medicalTransactions
      .filter(t => t.date.substring(0, 7) !== currentMonthStr && t.type === 'expense')
      .map(t => t.date.substring(0, 7))
  );
  const totalMedicalMonths = Math.max(1, uniqueMonthsWithMedical.size);
  const avgMonthlyMedical = historicalMedical / totalMedicalMonths;
  const medicalLeewayBuffer = Math.max(15000, avgMonthlyMedical * 3);

  const getGoalMonthlyTarget = (g: FinancialGoal) => {
    const today = new Date();
    const target = new Date(g.targetDate);
    const diffTime = target.getTime() - today.getTime();
    const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30.4));
    const remainingVal = Math.max(0, g.targetAmount - g.currentAmount);
    if (diffMonths <= 0) return remainingVal;
    return Math.round(remainingVal / diffMonths);
  };

  const isGoalFundedThisMonth = (g: FinancialGoal) => {
    const monthlyTarget = getGoalMonthlyTarget(g);
    if (monthlyTarget <= 0) return true;
    
    const matchedSum = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .filter(t => t.title.toLowerCase().includes(g.name.toLowerCase()) || g.name.toLowerCase().includes(t.title.toLowerCase()))
      .reduce((sum, t) => sum + t.amount, 0);

    return matchedSum >= monthlyTarget * 0.9;
  };

  const getFilteredDbJson = () => {
    const fullObj = { settings, accounts, goals, transactions };
    const rawStr = JSON.stringify(fullObj, null, 2);
    if (!dbSearchQuery) return rawStr;
    const lines = rawStr.split('\n');
    const filtered = lines.filter(line => line.toLowerCase().includes(dbSearchQuery.toLowerCase()));
    return filtered.join('\n');
  };

  const getAutoDetectedCommitments = () => {
    const potential: Omit<RecurringCommitment, 'id'>[] = [];
    const groups: { [key: string]: Transaction[] } = {};
    
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const key = `${t.category.toLowerCase()}_${t.title.toLowerCase().substring(0, 8)}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(t);
      }
    });

    Object.keys(groups).forEach(key => {
      const list = groups[key];
      if (list.length >= 2) {
        const months = new Set(list.map(t => t.date.substring(0, 7)));
        if (months.size >= 2) {
          const avgAmount = list.reduce((sum, t) => sum + t.amount, 0) / list.length;
          const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date));
          const latest = sorted[0];
          const day = parseInt(latest.date.substring(8, 10)) || 5;

          let type: 'sip' | 'emi' | 'rent' | 'insurance' | 'subscription' = 'subscription';
          const titleLower = latest.title.toLowerCase();
          if (titleLower.includes('sip') || latest.category === 'Investments' || titleLower.includes('mutual') || titleLower.includes('fund')) type = 'sip';
          else if (titleLower.includes('emi') || titleLower.includes('loan') || titleLower.includes('mortgage')) type = 'emi';
          else if (titleLower.includes('rent') || latest.category === 'Rent') type = 'rent';
          else if (titleLower.includes('insurance') || titleLower.includes('lic') || titleLower.includes('medi')) type = 'insurance';

          const alreadyExists = recurring.some(r => 
            r.name.toLowerCase().includes(latest.title.toLowerCase()) || 
            (r.type === type && Math.abs(r.amount - avgAmount) / r.amount < 0.1)
          );

          if (!alreadyExists) {
            potential.push({
              name: latest.title,
              amount: Math.round(avgAmount),
              dayOfMonth: day,
              type,
              isActive: true,
              accountId: latest.accountId
            });
          }
        }
      }
    });

    return potential;
  };

  const getCommitmentPaidStatus = (item: RecurringCommitment) => {
    const currentMonthPrefix = new Date().toISOString().substring(0, 7);
    const match = transactions.find(t => {
      if (t.type !== 'expense') return false;
      if (t.date.substring(0, 7) !== currentMonthPrefix) return false;
      if (item.accountId && t.accountId !== item.accountId) return false;
      
      const titleMatch = t.title.toLowerCase().includes(item.name.toLowerCase()) || 
                         item.name.toLowerCase().includes(t.title.toLowerCase());
      
      const amountMatch = Math.abs(t.amount - item.amount) / item.amount <= 0.2;
      return titleMatch && amountMatch;
    });

    return !!match;
  };

  const getGroupSum = (groupList: Account[]) => {
    return groupList.reduce((sum, a) => {
      const accLedgerBalance = transactions
        .filter(t => t.accountId === a.id)
        .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
      return sum + a.currentBalance + accLedgerBalance;
    }, 0);
  };

  const renderGroupCards = (groupList: Account[]) => {
    return groupList.map(acc => {
      const accLedgerBalance = transactions
        .filter(t => t.accountId === acc.id)
        .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
      const displayBalance = acc.currentBalance + accLedgerBalance;
      
      let typeLabel = acc.type.replace('_', ' ');
      if (acc.type === 'checking') typeLabel = 'UPI / Cash';
      if (acc.type === 'dmat') typeLabel = 'Mutual Fund';
      if (acc.type === 'fd') typeLabel = 'Fixed Deposit';
      if (acc.type === 'epf_ppf') typeLabel = 'EPF / PPF';

      return (
        <div key={acc.id} className={`account-mini-card ${acc.type}`}>
          <div className="account-mini-header">
            <span>{acc.institution}</span>
            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.8 }}>
              {typeLabel}
            </span>
          </div>
          <div className="account-mini-name">{acc.name}</div>
          <div className={`account-mini-balance ${acc.type === 'credit_card' ? 'liability' : 'asset'}`}>
            {settings.currency}{displayBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="account-mini-actions">
            <button className="delete-btn" onClick={() => handleDeleteAccount(acc.id)} title="Delete account">
              <Trash2 size={12} style={{ color: 'var(--danger)' }} />
            </button>
          </div>
        </div>
      );
    });
  };

  if (loading && transactions.length === 0) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100%', alignItems: 'center', justifyContent: 'center', background: '#090a0f', color: '#8b5cf6' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <Activity size={48} className="logo-icon animate-spin" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#f3f4f6' }}>Initializing Local Host Database...</h2>
        </div>
      </div>
    );
  }

  // Render onboarding view if not completed
  if (!loading && settings.onboarded === false) {
    const handleFinishOnboarding = async () => {
      try {
        // 1. Save settings
        const settingsRes = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            monthlyIncome: parseFloat(onboardingData.monthlyIncome),
            fixedExpenses: parseFloat(onboardingData.fixedExpenses),
            ollamaUrl: onboardingData.ollamaUrl,
            ollamaModel: onboardingData.ollamaModel,
            currency: onboardingData.currency,
            onboarded: true
          })
        });
        
        // 2. Create the first account
        if (onboardingData.accountName && onboardingData.accountBalance) {
          await fetch('/api/accounts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: onboardingData.accountName,
              institution: onboardingData.accountInstitution,
              type: onboardingData.accountType,
              currentBalance: onboardingData.accountBalance
            })
          });
        }
        
        // Refresh database data and close onboarding
        await fetchData();
      } catch (err) {
        console.error('Error completing onboarding:', err);
      }
    };

    return (
      <div className="onboarding-overlay">
        <div className="onboarding-card">
          <div className="onboarding-header">
            <PiggyBank size={48} className="onboarding-logo" />
            <h2 className="onboarding-title">Welcome to AFLOAT</h2>
            <p className="onboarding-subtitle">Your private, local personal finance risk controller</p>
          </div>
          
          <div className="onboarding-step-indicators">
            <div className={`onboarding-dot ${onboardingStep === 1 ? 'active' : ''}`} />
            <div className={`onboarding-dot ${onboardingStep === 2 ? 'active' : ''}`} />
            <div className={`onboarding-dot ${onboardingStep === 3 ? 'active' : ''}`} />
            <div className={`onboarding-dot ${onboardingStep === 4 ? 'active' : ''}`} />
          </div>

          <div className="onboarding-body">
            {onboardingStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'fadeIn 0.3s' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>🔐 100% Offline & Private by Design</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                  Afloat saves all financial transaction history, account details, and goals inside a private database file on this machine: <code>data/db.json</code>.
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                  No logins are synced to external cloud servers, and no tracking scripts are embedded. This keeps your personal runway planning completely confidential.
                </p>
                <div className="privacy-banner">
                  <ShieldCheck size={20} style={{ flexShrink: 0, color: 'var(--cyan)' }} />
                  <span>Your browser cookie profiles can be securely linked later via Playwright scripts to download transactions automatically.</span>
                </div>
              </div>
            )}

            {onboardingStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeIn 0.3s' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>📈 Define Your Baseline Metrics</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Choose your currency and tell us your base monthly income and fixed recurring costs (rent, insurance, bills).</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Currency Symbol</label>
                    <select value={onboardingData.currency} onChange={(e) => setOnboardingData({ ...onboardingData, currency: e.target.value })}>
                      <option value="$">$ (USD)</option>
                      <option value="€">€ (EUR)</option>
                      <option value="£">£ (GBP)</option>
                      <option value="₹">₹ (INR)</option>
                      <option value="¥">¥ (JPY)</option>
                      <option value="₪">₪ (ILS)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Net Monthly Income</label>
                    <input 
                      type="number" 
                      value={onboardingData.monthlyIncome} 
                      onChange={(e) => setOnboardingData({ ...onboardingData, monthlyIncome: e.target.value })} 
                      required 
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Fixed Monthly Expenses (Rent, Bills, Insurances)</label>
                  <input 
                    type="number" 
                    value={onboardingData.fixedExpenses} 
                    onChange={(e) => setOnboardingData({ ...onboardingData, fixedExpenses: e.target.value })} 
                    required 
                  />
                </div>
              </div>
            )}

            {onboardingStep === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeIn 0.3s' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>💳 Create Your First Account</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Add a card or bank register to model your baseline net worth.</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Account Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Checking Account" 
                      value={onboardingData.accountName} 
                      onChange={(e) => setOnboardingData({ ...onboardingData, accountName: e.target.value })} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Institution</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Chase" 
                      value={onboardingData.accountInstitution} 
                      onChange={(e) => setOnboardingData({ ...onboardingData, accountInstitution: e.target.value })} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Type</label>
                    <select value={onboardingData.accountType} onChange={(e) => setOnboardingData({ ...onboardingData, accountType: e.target.value as any })}>
                      <option value="checking">Checking / UPI (Asset)</option>
                      <option value="savings">Savings Bank Account (Asset)</option>
                      <option value="stock">Equity / Demat Shares (Asset)</option>
                      <option value="dmat">Mutual Funds Portfolio (Asset)</option>
                      <option value="fd">Fixed Deposit / FD (Asset)</option>
                      <option value="gold">Gold Investment (Asset)</option>
                      <option value="epf_ppf">EPF / PPF Balance (Asset)</option>
                      <option value="credit_card">Credit Card (Liability)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Starting Balance</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 5000" 
                      value={onboardingData.accountBalance} 
                      onChange={(e) => setOnboardingData({ ...onboardingData, accountBalance: e.target.value })} 
                    />
                  </div>
                </div>
              </div>
            )}

            {onboardingStep === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'fadeIn 0.3s' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>🤖 Local AI Co-Pilot Config</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                  Afloat can link to a local **Ollama** installation to act as your private AI financial advisor. 
                </p>
                
                <div style={{ 
                  background: 'rgba(255, 255, 255, 0.02)', 
                  border: '1px solid rgba(255, 255, 255, 0.08)', 
                  borderRadius: '14px', 
                  padding: '1.1rem', 
                  fontSize: '0.85rem',
                  lineHeight: '1.45'
                }}>
                  <h4 style={{ fontWeight: 600, color: 'var(--accent)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    💡 Don't have Ollama yet? Follow these simple steps:
                  </h4>
                  <ol style={{ paddingLeft: '1.2rem', margin: 0, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <li>
                      Download and install the free app from <a href="https://ollama.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline', fontWeight: '500' }}>ollama.com</a>.
                    </li>
                    <li>
                      Open/launch Ollama on your computer.
                    </li>
                    <li>
                      Open your Terminal (Mac) or Command Prompt (Windows) and copy-paste this command to download the model:
                      <code style={{ 
                        display: 'block', 
                        background: 'rgba(0, 0, 0, 0.3)', 
                        padding: '0.4rem 0.6rem', 
                        borderRadius: '6px', 
                        marginTop: '0.35rem', 
                        fontFamily: 'monospace', 
                        fontSize: '0.8rem',
                        color: '#e4e4e7', 
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        userSelect: 'all'
                      }}>
                        ollama run llama3
                      </code>
                    </li>
                    <li>
                      Keep Ollama running in the background while using Afloat!
                    </li>
                  </ol>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Ollama Endpoint URL</label>
                    <input 
                      type="text" 
                      value={onboardingData.ollamaUrl} 
                      onChange={(e) => setOnboardingData({ ...onboardingData, ollamaUrl: e.target.value })} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Model Tag</label>
                    <input 
                      type="text" 
                      value={onboardingData.ollamaModel} 
                      onChange={(e) => setOnboardingData({ ...onboardingData, ollamaModel: e.target.value })} 
                    />
                  </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  *If you don't have Ollama or want to skip this, just click <strong>Finish</strong> below. The app will automatically run using its built-in rule-based fallback analyzer.*
                </p>
              </div>
            )}
          </div>

          <div className="onboarding-footer">
            {onboardingStep > 1 ? (
              <button className="btn btn-secondary" onClick={() => setOnboardingStep(onboardingStep - 1)}>
                Back
              </button>
            ) : (
              <div />
            )}
            
            {onboardingStep < 4 ? (
              <button className="btn btn-primary" onClick={() => setOnboardingStep(onboardingStep + 1)}>
                Next Step
              </button>
            ) : (
              <button className="btn btn-primary" onClick={handleFinishOnboarding}>
                Finish & Go to Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* ----------------- APP HEADER ----------------- */}
      <header className="app-header">
        <div className="logo-section">
          <PiggyBank size={32} className="logo-icon" />
          <div>
            <h1 className="logo-text">AFLOAT</h1>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '-2px' }}>Local-First Personal Finance</span>
          </div>
        </div>
        
        <div className="header-actions">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span>Network: <strong style={{ color: 'var(--success)' }}>Local Host</strong></span>
            <span>Mobile bind: <strong style={{ color: 'var(--info)' }}>0.0.0.0</strong></span>
          </div>
          
          <button className="btn btn-secondary" onClick={() => setSettingsOpen(true)}>
            <SettingsIcon size={16} />
            Settings
          </button>
        </div>
      </header>

      {/* ----------------- HEALTH RISK BANNER ----------------- */}
      {balance <= 0 ? (
        <div className="alert-banner critical">
          <ShieldAlert size={20} className="alert-icon" />
          <div className="alert-content">
            <h4>Bankruptcy Alert!</h4>
            <p>Your current liquid balance is negative or zero ({settings.currency}{balance.toFixed(2)}). You have exhausted your runway and are running on debt. Reduce fixed expenses and freeze discretionary purchases immediately.</p>
          </div>
        </div>
      ) : runwayMonths < 2.0 ? (
        <div className="alert-banner warning">
          <AlertTriangle size={20} className="alert-icon" />
          <div className="alert-content">
            <h4>Low Savings Runway Warning!</h4>
            <p>Your liquid reserves will only support you for <strong>{runwayMonths.toFixed(1)} months</strong> at current spending habits. Building an emergency fund of at least 3 months is highly recommended to protect against bankruptcy.</p>
          </div>
        </div>
      ) : goalsLaggingCount > 0 ? (
        <div className="alert-banner info">
          <Info size={20} className="alert-icon" />
          <div className="alert-content">
            <h4>Financial Goals Alert</h4>
            <p>You have <strong>{goalsLaggingCount} goal{goalsLaggingCount > 1 ? 's' : ''} underfunded</strong> based on your current savings rate. You need an extra {settings.currency}{Math.max(0, totalMonthlyGoalSavingsRequired - monthlySavingsRate).toFixed(0)}/month in savings to hit your deadlines.</p>
          </div>
        </div>
      ) : null}

      {/* ----------------- QUICK-START CHECKLIST ----------------- */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1.25rem 1.5rem', background: 'rgba(139, 92, 246, 0.04)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '20px' }}>
        <div 
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => setChecklistOpen(!checklistOpen)}
        >
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
              🚀 Quick-Start Checklist {checklistOpen ? '➖' : '➕'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0.15rem 0 0 0' }}>
              Follow these simple steps to customize your private financial planner.
            </p>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {checklistOpen ? 'Hide Steps' : 'Show Steps'}
          </span>
        </div>

        {checklistOpen && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginTop: '1.25rem', animation: 'modalSlide 0.25s' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '1.1rem' }}>{settings.monthlyIncome > 0 ? '✅' : '⏳'}</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>1. Income & Expenses</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Set your baseline cash inflow and fixed expenses in settings.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '1.1rem' }}>{accounts.length > 0 ? '✅' : '⏳'}</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>2. Register Accounts</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Link bank accounts, Zerodha Demat portfolios, or cash registers.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '1.1rem' }}>{transactions.length > 0 ? '✅' : '⏳'}</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>3. Automate Data Tracking</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>We auto-extract transactions and investments from your CAS and bank statement emails securely.</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '1.1rem' }}>{goals.length > 0 ? '✅' : '⏳'}</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>4. Define Goals</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Add savings milestones like SIP mutual funds or emergency funds.</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ----------------- MONTHLY OVERVIEW ANALYTICS CONSOLE ----------------- */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1.5rem', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)', borderRadius: '20px' }}>
        <div 
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => setOverviewOpen(!overviewOpen)}
        >
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
              📊 Monthly Cash-Flow & Goals Tracker {overviewOpen ? 'Hide ➖' : 'Show ➕'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>
              Your high-level monthly health: spending trackers, savings goals progress, and fixed bill shares.
            </p>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {overviewOpen ? 'Hide Overview' : 'View Overview'}
          </span>
        </div>

        {overviewOpen && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '1.25rem', animation: 'modalSlide 0.25s' }}>
            
            {/* Sub-panel 1: Cash flow tracker */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}
                onClick={() => setInflowOutflowOpen(!inflowOutflowOpen)}
              >
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  💵 Inflow vs. Spend Tracker {inflowOutflowOpen ? '➖' : '➕'}
                </h4>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{inflowOutflowOpen ? 'Collapse' : 'Expand'}</span>
              </div>
              
              {inflowOutflowOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', animation: 'modalSlide 0.2s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Money In (This Month):</span>
                    <strong style={{ color: 'var(--success)' }}>{settings.currency}{currentMonthInflow.toLocaleString()}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Money Spent (This Month):</span>
                    <strong style={{ color: 'var(--danger)' }}>{settings.currency}{currentMonthOutflow.toLocaleString()}</strong>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.3)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${Math.min(100, (currentMonthOutflow / (currentMonthInflow || 1)) * 100)}%`, 
                      height: '100%', 
                      background: currentMonthRemaining >= 0 ? 'var(--accent)' : 'var(--danger)' 
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.4rem', marginTop: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>Net Savings Remaining:</span>
                    <strong style={{ color: currentMonthRemaining >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {settings.currency}{currentMonthRemaining.toLocaleString()}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Sub-panel 2: Goals & SIP progress */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}
                onClick={() => setSavingGoalsOpen(!savingGoalsOpen)}
              >
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  🎯 Saving Goals & SIPs {savingGoalsOpen ? '➖' : '➕'}
                </h4>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{savingGoalsOpen ? 'Collapse' : 'Expand'}</span>
              </div>
              
              {savingGoalsOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', animation: 'modalSlide 0.2s' }}>
                  {goals.length === 0 ? (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No active financial goals defined.</span>
                  ) : (
                    goals.map(g => {
                      const monthlyTarget = getGoalMonthlyTarget(g);
                      const isFunded = isGoalFundedThisMonth(g);
                      return (
                        <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                          <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }} title={g.name}>
                            {g.name}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                              {settings.currency}{monthlyTarget.toLocaleString()}/mo
                            </span>
                            <span style={{ fontSize: '0.7rem', padding: '0.05rem 0.25rem', borderRadius: '4px', background: isFunded ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: isFunded ? 'var(--success)' : 'var(--warning)' }}>
                              {isFunded ? '✓ Saved' : '⏳ Pending'}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Sub-panel 3: Bills & EMIs share */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}
                onClick={() => setBillsShareOpen(!billsShareOpen)}
              >
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  ⚠️ Your Fixed Monthly Bills {billsShareOpen ? '➖' : '➕'}
                </h4>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{billsShareOpen ? 'Collapse' : 'Expand'}</span>
              </div>
              
              {billsShareOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', animation: 'modalSlide 0.2s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Promised Bills:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {settings.currency}{recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0).toLocaleString()}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Bills Share of Income:</span>
                    <strong style={{ color: (recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / settings.monthlyIncome) > 0.5 ? '#f87171' : 'var(--success)' }}>
                      {((recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / (settings.monthlyIncome || 1)) * 100).toFixed(0)}%
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.4rem', marginTop: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>Your money will last:</span>
                    <strong style={{ color: runwayMonths >= 3 ? 'var(--success)' : runwayMonths >= 1.5 ? 'var(--warning)' : 'var(--danger)' }}>
                      {runwayMonths > 99 ? 'Forever' : `${runwayMonths.toFixed(1)} Months`}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {/* Sub-panel 4: Medical Spends & Leeway */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}
                onClick={() => setMedicalOpen(!medicalOpen)}
              >
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  🏥 Medical Spends & Leeway {medicalOpen ? '➖' : '➕'}
                </h4>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{medicalOpen ? 'Collapse' : 'Expand'}</span>
              </div>
              
              {medicalOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', animation: 'modalSlide 0.2s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Spent (This Month):</span>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {settings.currency}{currentMonthMedical.toLocaleString()}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Historic Total:</span>
                    <strong style={{ color: 'var(--text-muted)' }}>
                      {settings.currency}{historicalMedical.toLocaleString()}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.4rem', marginTop: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>Leeway Buffer:</span>
                    <strong style={{ color: 'var(--accent)' }}>
                      {settings.currency}{medicalLeewayBuffer.toLocaleString()}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                    <strong style={{ color: balance >= medicalLeewayBuffer ? 'var(--success)' : 'var(--warning)' }}>
                      {balance >= medicalLeewayBuffer ? '✓ Buffer Covered' : '⚠️ Top-up Needed'}
                    </strong>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* ----------------- SUMMARY CARDS ----------------- */}
      <section id="tour-runway" className={`stats-row ${showTour && tourStep === 0 ? 'tour-highlight' : ''}`}>
        <div className="stat-card">
          <span className="stat-label">Total Money</span>
          <span className={`stat-value ${balance >= 0 ? 'healthy' : 'danger'}`}>
            {settings.currency}{balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="stat-sub">Cash in bank & wallet</span>
        </div>
        
        <div className="stat-card">
          <span className="stat-label">Monthly Spending</span>
          <span className="stat-value info">
            {settings.currency}{burnRate.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </span>
          <span className="stat-sub">Fixed bills + actual spends</span>
        </div>
        
        <div className="stat-card">
          <span className="stat-label">Savings Lifeline</span>
          <span className={`stat-value ${runwayMonths >= 3 ? 'healthy' : runwayMonths >= 1.5 ? 'warning' : 'danger'}`}>
            {runwayMonths > 99 ? '∞' : `${runwayMonths.toFixed(1)} mo`}
          </span>
          <span className="stat-sub">How long your savings last</span>
        </div>
        
        <div className="stat-card">
          <span className="stat-label">Month's Surplus</span>
          <span className={`stat-value ${monthlySavingsRate >= 0 ? 'healthy' : 'danger'}`}>
            {settings.currency}{monthlySavingsRate.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
          </span>
          <span className="stat-sub">{monthlySavingsRate >= 0 ? 'Extra cash saved this month' : 'Over-spending deficit'}</span>
        </div>
      </section>

      {/* ----------------- CORE DASHBOARD GRID ----------------- */}
      <main className="main-column">
          
          {/* WIDGET 0: Registered Accounts & Cards */}
          <div className="card">
            <div className="card-title-row">
              <h3 className="card-title">
                <CreditCard size={18} style={{ color: 'var(--accent)' }} />
                My Cash, Investments & Debts
              </h3>
              <button className="btn btn-primary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', height: 'auto' }} onClick={() => setAccountModalOpen(true)}>
                <Plus size={14} /> Add Bank Account or Asset
              </button>
            </div>
            
            {accounts.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No accounts registered. Click Add to register checking, savings, Demat shares, or gold balances.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* GROUP 1: UPI & Bank Balance */}
                {bankAccounts.length > 0 && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>📱 Bank Accounts & UPI Wallets</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total: {settings.currency}{getGroupSum(bankAccounts).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {renderGroupCards(bankAccounts)}
                    </div>
                  </div>
                )}

                {/* GROUP 2: Demat & Mutual Funds */}
                {dematAccounts.length > 0 && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>📈 Stock Portfolios & Mutual Funds</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total: {settings.currency}{getGroupSum(dematAccounts).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {renderGroupCards(dematAccounts)}
                    </div>
                  </div>
                )}

                {/* GROUP 3: Reserve Holdings */}
                {reserveAccounts.length > 0 && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🔒 Fixed Deposits, Gold & PPF</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total: {settings.currency}{getGroupSum(reserveAccounts).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {renderGroupCards(reserveAccounts)}
                    </div>
                  </div>
                )}

                {/* GROUP 4: Liabilities */}
                {liabilityAccounts.length > 0 && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f87171', textTransform: 'uppercase', letterSpacing: '0.05em' }}>💳 What I Owe (Debts & Credit Cards)</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f87171' }}>Total: {settings.currency}{getGroupSum(liabilityAccounts).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {renderGroupCards(liabilityAccounts)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* WIDGET 1: Discretionary spend Simulator */}
          <div id="tour-goals" className={`card ${showTour && tourStep === 1 ? 'tour-highlight' : ''}`}>
            <div className="card-title-row">
              <h3 className="card-title">
                <Activity size={18} style={{ color: 'var(--accent)' }} />
                Test a Big Purchase (Simulator)
              </h3>
              {simExpense > 0 && (
                <button className="delete-btn" onClick={() => setSimExpense(0)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                  <RotateCcw size={12} /> Reset
                </button>
              )}
            </div>
            <div className="simulator-container">
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Planning to go out, buy a luxury item, or travel? Drag the slider to see how spending cash immediately affects your runway and goal times.
              </p>
              
              <div className="slider-wrapper">
                <div className="slider-labels">
                  <span>Simulate Spending Amount</span>
                  <strong style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>{settings.currency}{simExpense}</strong>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max={Math.max(1000, balance)} 
                  step="10" 
                  value={simExpense} 
                  onChange={(e) => setSimExpense(parseInt(e.target.value, 10))} 
                />
              </div>

              {simExpense > 0 && (
                <div className="sim-results">
                  <h4>What changes if you spend this?</h4>
                  <div className="sim-metrics-grid">
                    <div className="sim-metric-card">
                      <span className="sim-metric-label">Remaining Money</span>
                      <div className={`sim-metric-value ${simulatedBalance >= 0 ? '' : 'danger'}`} style={{ color: simulatedBalance <= 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                        {settings.currency}{simulatedBalance.toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="sim-metric-card">
                      <span className="sim-metric-label">Savings Lifeline</span>
                      <div className="sim-metric-value" style={{ color: simulatedRunway >= 3 ? 'var(--success)' : simulatedRunway >= 1.5 ? 'var(--warning)' : 'var(--danger)' }}>
                        {simulatedRunway.toFixed(1)} months
                      </div>
                    </div>
                  </div>
                  
                  {simulatorGoalImpacts.length > 0 ? (
                    <div className="sim-impacts-list">
                      <span style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Impact on Goals:</span>
                      {simulatorGoalImpacts.map((imp, idx) => (
                        <div key={idx} className="sim-impact-item">
                          <AlertTriangle size={12} />
                          <span>
                            {imp.name} is delayed by <strong>{imp.delayDays} days</strong> (uses {imp.percentOfGoal.toFixed(1)}% of goal budget)
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.8rem', color: 'var(--success)', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <PlusCircle size={12} /> No measurable delay on active goals.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* WIDGET 2: Financial Goals Tracker */}
          <div className="card">
            <div className="card-title-row">
              <h3 className="card-title">
                <PiggyBank size={18} style={{ color: 'var(--accent)' }} />
                My Savings Goals & Targets ({goals.length})
              </h3>
              <button className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} onClick={() => {
                setNewGoal({
                  id: '',
                  name: '',
                  targetAmount: '',
                  currentAmount: '',
                  targetDate: new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0],
                  priority: 2
                });
                setGoalModalOpen(true);
              }}>
                <Plus size={14} /> Add Goal
              </button>
            </div>
            
            {goals.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '12px' }}>
                <PiggyBank size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                <p>No financial goals set. Creating goals helps you map savings benchmarks.</p>
              </div>
            ) : (
              <div className="goals-grid">
                {goalsWithStatus.map(goal => {
                  const strokeDash = 2 * Math.PI * 27; // Circle radius is 27
                  const offset = strokeDash - (goal.percent / 100) * strokeDash;
                  
                  return (
                    <div key={goal.id} className="goal-card">
                      <div className="goal-header">
                        <span className="goal-name">{goal.name}</span>
                        <span className={`goal-priority p${goal.priority}`}>
                          P{goal.priority === 1 ? 'High' : goal.priority === 2 ? 'Medium' : 'Low'}
                        </span>
                      </div>
                      
                      <div className="goal-body">
                        <div className="goal-progress-circle">
                          <svg>
                            <circle className="circle-bg" cx="30" cy="30" r="27" />
                            <circle 
                              className="circle-val" 
                              cx="30" 
                              cy="30" 
                              r="27" 
                              strokeDasharray={strokeDash}
                              strokeDashoffset={offset}
                            />
                          </svg>
                          <span className="goal-pct">{Math.round(goal.percent)}%</span>
                        </div>
                        
                        <div className="goal-stats">
                          <div className="goal-amount-row">
                            <span style={{ color: 'var(--text-secondary)' }}>Saved:</span>
                            <strong>{settings.currency}{goal.currentAmount.toLocaleString()}</strong>
                          </div>
                          <div className="goal-amount-row">
                            <span style={{ color: 'var(--text-secondary)' }}>Target:</span>
                            <span>{settings.currency}{goal.targetAmount.toLocaleString()}</span>
                          </div>
                          <span className="goal-date">Deadline: {goal.targetDate}</span>
                        </div>
                      </div>
                      
                      <div className="goal-req">
                        <span>Required contribution:</span>
                        <strong style={{ color: goal.isOntrack ? 'var(--success)' : 'var(--danger)' }}>
                          {settings.currency}{Math.round(goal.requiredPerMonth)}/mo
                        </strong>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '0.5rem', justifyContent: 'flex-end' }}>
                        <button className="tab-btn" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => startEditGoal(goal)}>Edit</button>
                        <button className="tab-btn" style={{ padding: '2px 8px', fontSize: '0.75rem', color: 'var(--danger)' }} onClick={() => handleDeleteGoal(goal.id)}>Delete</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* WIDGET 3: Transactions / Data Importer */}
          <div id="tour-ledger" className={`card ${showTour && tourStep === 3 ? 'tour-highlight' : ''}`}>
            <div className="card-title-row">
              <h3 className="card-title">
                <FileSpreadsheet size={18} style={{ color: 'var(--accent)' }} />
                My Transaction Spends Log
              </h3>
              
              {selectedTxIds.length > 0 && activeTxTab === 'list' && (
                <button className="btn btn-danger" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', animation: 'modalSlide 0.2s' }} onClick={handleBulkDelete}>
                  <Trash2 size={12} /> Delete Selected ({selectedTxIds.length})
                </button>
              )}

              <div className="tab-container" style={{ margin: 0, scale: '0.9' }}>
                <button className={`tab-btn ${activeTxTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTxTab('list')}>All Spends Log</button>
                <button className={`tab-btn ${activeTxTab === 'add' ? 'active' : ''}`} onClick={() => setActiveTxTab('add')}>Enter Manually</button>
                <button className={`tab-btn ${activeTxTab === 'csv' ? 'active' : ''}`} onClick={() => setActiveTxTab('csv')}>Paste Statements</button>
                <button className={`tab-btn ${activeTxTab === 'sync' ? 'active' : ''}`} onClick={() => setActiveTxTab('sync')}>Auto-Link Scrapers</button>
                <button className={`tab-btn ${activeTxTab === 'commitments' ? 'active' : ''}`} onClick={() => setActiveTxTab('commitments')}>Fixed Monthly Bills</button>
              </div>
            </div>

            {/* TAB 1: Ledger list */}
            {activeTxTab === 'list' && (
              <div className="tx-table-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Showing {visibleTransactions.length} of {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Filter Account:</span>
                      <select 
                        value={filterAccountId} 
                        onChange={(e) => setFilterAccountId(e.target.value)}
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer' }}
                      >
                        <option value="all">All Accounts</option>
                        <option value="unlinked">Unlinked Balance</option>
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>{acc.institution} - {acc.name}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Payment Mode:</span>
                      <select 
                        value={filterPaymentMode} 
                        onChange={(e) => setFilterPaymentMode(e.target.value as any)}
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer' }}
                      >
                        <option value="all">All Modes</option>
                        <option value="digital">💻 Digital (UPI/Card)</option>
                        <option value="cash">💵 Cash Balance</option>
                      </select>
                    </div>
                  </div>
                </div>

                {visibleTransactions.length === 0 ? (
                  <div className="guided-empty-card">
                    <div className="guided-empty-title">
                      <FileSpreadsheet size={20} style={{ color: 'var(--accent)' }} />
                      Get Started: Populate Your Local Ledger
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '500px', margin: '0 auto', lineHeight: '1.4' }}>
                      Afloat runs 100% offline. Choose one of these 3 easy paths to safely import your bank transactions:
                    </p>
                    
                    <div className="guided-empty-grid">
                      <div className="guided-empty-step" style={{ cursor: 'pointer' }} onClick={() => setActiveTxTab('add')}>
                        <span className="guided-empty-step-num">Method 1</span>
                        <span className="guided-empty-step-title">Manual Logging</span>
                        <span className="guided-empty-step-desc">Perfect for tracking cash expenses or one-off items. Click here to open the entry form.</span>
                      </div>
                      
                      <div className="guided-empty-step" style={{ cursor: 'pointer' }} onClick={() => setActiveTxTab('csv')}>
                        <span className="guided-empty-step-num">Method 2</span>
                        <span className="guided-empty-step-title">Paste CSV Statements</span>
                        <span className="guided-empty-step-desc">Export a CSV statement from your bank portal and copy-paste rows in bulk. Click here to paste.</span>
                      </div>
                      
                      <div className="guided-empty-step">
                        <span className="guided-empty-step-num">Method 3</span>
                        <span className="guided-empty-step-title">Scraper Sync Script</span>
                        <span className="guided-empty-step-desc">Automate your bank downloads locally: run <code>node scripts/sync-agent.js</code> in your terminal.</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: '40px', paddingRight: '0' }}>
                          <input 
                            type="checkbox" 
                            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--accent)' }}
                            checked={selectedTxIds.length === visibleTransactions.length && visibleTransactions.length > 0} 
                            onChange={() => {
                              if (selectedTxIds.length === visibleTransactions.length) {
                                setSelectedTxIds([]);
                              } else {
                                setSelectedTxIds(visibleTransactions.map(tx => tx.id));
                              }
                            }}
                          />
                        </th>
                        <th>Date</th>
                        <th>Payee/Title</th>
                        <th>Category</th>
                        <th>Mode</th>
                        <th>Amount</th>
                        <th style={{ width: '40px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleTransactions.map(tx => (
                        <tr key={tx.id} style={{ background: selectedTxIds.includes(tx.id) ? 'rgba(139, 92, 246, 0.05)' : '' }}>
                          <td style={{ width: '40px', paddingRight: '0' }}>
                            <input 
                              type="checkbox" 
                              style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--accent)' }}
                              checked={selectedTxIds.includes(tx.id)} 
                              onChange={() => handleToggleSelectTx(tx.id)}
                            />
                          </td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{tx.date}</td>
                          <td style={{ fontWeight: 500 }}>{tx.title}</td>
                          <td>
                            <span className={`category-tag ${getCategoryClass(tx.category)}`}>{tx.category}</span>
                          </td>
                          <td style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {tx.paymentMode === 'cash' ? '💵 Cash' : '💻 UPI'}
                          </td>
                          <td className={tx.type === 'income' ? 'amount-income' : 'amount-expense'}>
                            {tx.type === 'income' ? '+' : '-'}{settings.currency}{tx.amount.toFixed(2)}
                          </td>
                          <td>
                            <button className="delete-btn" onClick={() => handleDeleteTx(tx.id)} title="Delete transaction">
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TAB 2: Manual Add Form */}
            {activeTxTab === 'add' && (
              <form onSubmit={handleAddTx} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Transaction Type</label>
                    <select value={newTx.type} onChange={(e) => setNewTx({ ...newTx, type: e.target.value as 'income' | 'expense' })}>
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input type="date" value={newTx.date} onChange={(e) => setNewTx({ ...newTx, date: e.target.value })} required />
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Payee/Description</label>
                    <input type="text" placeholder="e.g. Starbucks" value={newTx.title} onChange={(e) => setNewTx({ ...newTx, title: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Amount ({settings.currency})</label>
                    <input type="number" step="0.01" placeholder="0.00" value={newTx.amount} onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })} required />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Category</label>
                    <select value={newTx.category} onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}>
                      <option value="Discretionary">Discretionary Spend</option>
                      <option value="Groceries">Groceries</option>
                      <option value="Medical">Medical & Healthcare</option>
                      <option value="Rent">Rent & Mortgage</option>
                      <option value="Dining Out">Dining Out</option>
                      <option value="Transport">Transport & Gas</option>
                      <option value="Utilities">Utilities & Bills</option>
                      <option value="Entertainment">Entertainment & Subscriptions</option>
                      <option value="Salary">Salary & Income Source</option>
                    </select>
                  </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Link to Account</label>
                    <select value={newTx.accountId || ''} onChange={(e) => setNewTx({ ...newTx, accountId: e.target.value || '' })}>
                      <option value="">Unlinked Balance</option>
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.institution} - {acc.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Payment Mode</label>
                    <select value={newTx.paymentMode} onChange={(e) => setNewTx({ ...newTx, paymentMode: e.target.value as 'digital' | 'cash' })}>
                      <option value="digital">💻 Digital (UPI / Card / NetBanking)</option>
                      <option value="cash">💵 Physical Cash</option>
                    </select>
                  </div>
                </div>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>Record Transaction</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveTxTab('list')}>Cancel</button>
                </div>
              </form>
            )}

            {/* TAB 3: CSV Import Form */}
            {activeTxTab === 'csv' && (
              <form onSubmit={handleCSVImport} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Paste CSV lines from your bank app. We will parse fields like Date, Description, and Amount, then auto-categorize.
                </p>
                <div className="form-group">
                  <label>Import to Account</label>
                  <select 
                    value={importAccountId} 
                    onChange={(e) => setImportAccountId(e.target.value)}
                    style={{ marginBottom: '0.5rem' }}
                  >
                    <option value="">Unlinked (General Cash)</option>
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.institution} - {acc.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <textarea 
                    rows={6} 
                    placeholder="Date,Description,Amount&#10;2026-08-14,Starbucks Coffee,-6.50&#10;2026-08-15,Employers Paycheck,2250.00" 
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    required
                    style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}
                  />
                </div>
                
                {csvStatus.message && (
                  <div style={{ fontSize: '0.85rem', color: csvStatus.success ? 'var(--success)' : csvStatus.success === false ? 'var(--danger)' : 'var(--text-primary)', padding: '0.25rem 0' }}>
                    {csvStatus.message}
                  </div>
                )}
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>Start Import Parse</button>
                  <button type="button" className="btn btn-secondary" onClick={() => { setCsvText(''); setActiveTxTab('list'); }}>Cancel</button>
                </div>
              </form>
            )}

            {/* TAB 4: Statement Sync & NSDL CAS Parser Info */}
            {/* TAB 5: Recurring Commitments Ledger */}
            {activeTxTab === 'commitments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'modalSlide 0.25s' }}>
                
                {/* Auto-detected banners */}
                {getAutoDetectedCommitments().length > 0 && (
                  <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent)', margin: '0 0 0.5rem 0' }}>
                      💡 Auto-Detected Commitments
                    </h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0 0 0.75rem 0', lineHeight: '1.4' }}>
                      We found recurring payments in your statement history. Click confirm to add them to your registry:
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {getAutoDetectedCommitments().map((suggested, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '0.5rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{suggested.name}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              Average: {settings.currency}{suggested.amount.toLocaleString()} | Day: {suggested.dayOfMonth} | Type: {suggested.type.toUpperCase()}
                            </span>
                          </div>
                          <button 
                            className="btn btn-primary" 
                            style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', height: 'auto' }}
                            onClick={() => handleConfirmAutoDetected(suggested)}
                          >
                            Confirm Commitment
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Committed Cost Ratio Card */}
                {recurring.length > 0 && (
                  <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                      <span>Committed Monthly Income Ratio</span>
                      <span style={{ color: (recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / settings.monthlyIncome) > 0.5 ? '#f87171' : 'var(--success)' }}>
                        {((recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / (settings.monthlyIncome || 1)) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.3)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${Math.min(100, (recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / (settings.monthlyIncome || 1)) * 100)}%`, 
                        height: '100%', 
                        background: (recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / settings.monthlyIncome) > 0.5 ? '#ef4444' : 'var(--accent)'
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                      <span>Total Committed: {settings.currency}{recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0).toLocaleString()}</span>
                      <span>Income Baseline: {settings.currency}{settings.monthlyIncome.toLocaleString()}</span>
                    </div>

                    {/* Over commitment warning */}
                    {(recurring.reduce((sum, r) => sum + (r.isActive ? r.amount : 0), 0) / settings.monthlyIncome) > 0.5 && (
                      <div className="alert-banner warning" style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', fontSize: '0.75rem', display: 'flex', gap: '0.5rem', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
                        <AlertTriangle size={14} className="alert-icon" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div className="alert-content">
                          <p style={{ margin: 0, lineHeight: '1.3' }}>
                            <strong>Over-commitment Warning:</strong> Your fixed monthly EMIs, SIPs, and commitments consume more than 50% of your net income. Redesign discretionary spends to avoid cash deficit risks.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Cash default warning */}
                    {recurring.reduce((sum, r) => sum + (r.isActive && !getCommitmentPaidStatus(r) ? r.amount : 0), 0) > balance && (
                      <div className="alert-banner critical" style={{ marginTop: '0.5rem', padding: '0.5rem 0.75rem', fontSize: '0.75rem', display: 'flex', gap: '0.5rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                        <AlertTriangle size={14} className="alert-icon" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div className="alert-content">
                          <p style={{ margin: 0, lineHeight: '1.3' }}>
                            <strong>Cash Deficit Risk:</strong> Your upcoming unpaid commitments this month ({settings.currency}{recurring.reduce((sum, r) => sum + (r.isActive && !getCommitmentPaidStatus(r) ? r.amount : 0), 0).toLocaleString()}) exceed your current cash reserves ({settings.currency}{balance.toLocaleString()}).
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Commitments Table */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', alignItems: 'flex-start' }}>
                  
                  {/* Left Column: commitments list */}
                  <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: '0 0 0.75rem 0' }}>Active Commitments</h4>
                    {recurring.length === 0 ? (
                      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        No commitments registered. Enter your monthly recurring bills, EMIs, or SIP targets.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {recurring.map(item => {
                          const isPaid = getCommitmentPaidStatus(item);
                          return (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{item.name}</span>
                                  <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.3rem', borderRadius: '4px', background: isPaid ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: isPaid ? 'var(--success)' : 'var(--warning)' }}>
                                    {isPaid ? '🟢 Paid' : '⏳ Unpaid'}
                                  </span>
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                                  Type: {item.type.toUpperCase()} | Day: {item.dayOfMonth}th | {settings.currency}{item.amount.toLocaleString()}
                                </div>
                              </div>
                              
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input 
                                  type="checkbox" 
                                  checked={item.isActive} 
                                  onChange={() => handleToggleRecurringActive(item)}
                                  title="Toggle active status"
                                  style={{ cursor: 'pointer', width: '15px', height: '15px' }}
                                />
                                <button type="button" className="delete-btn" onClick={() => handleDeleteRecurring(item.id)} title="Delete commitment" style={{ background: 'none', border: 'none', padding: 0 }}>
                                  <Trash2 size={12} style={{ color: 'var(--danger)' }} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Add commitment form */}
                  <form onSubmit={handleAddRecurring} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: 0 }}>Register Recurring</h4>
                    
                    <div className="form-group">
                      <label>Commitment Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Home Loan EMI" 
                        value={newRecurring.name} 
                        onChange={(e) => setNewRecurring({ ...newRecurring, name: e.target.value })} 
                        required 
                        style={{ fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <div className="form-group">
                        <label>Amount ({settings.currency})</label>
                        <input 
                          type="number" 
                          placeholder="0" 
                          value={newRecurring.amount} 
                          onChange={(e) => setNewRecurring({ ...newRecurring, amount: e.target.value })} 
                          required 
                          style={{ fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
                        />
                      </div>
                      <div className="form-group">
                        <label>Due Day</label>
                        <input 
                          type="number" 
                          min="1" 
                          max="31" 
                          placeholder="5" 
                          value={newRecurring.dayOfMonth} 
                          onChange={(e) => setNewRecurring({ ...newRecurring, dayOfMonth: e.target.value })} 
                          required 
                          style={{ fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0.5rem' }}>
                      <div className="form-group">
                        <label>Type</label>
                        <select 
                          value={newRecurring.type} 
                          onChange={(e) => setNewRecurring({ ...newRecurring, type: e.target.value as any })}
                          style={{ fontSize: '0.75rem', padding: '0.35rem 0.5rem' }}
                        >
                          <option value="sip">Mutual Fund SIP</option>
                          <option value="emi">EMI / Loan Payment</option>
                          <option value="rent">Rent Payment</option>
                          <option value="insurance">Insurance Premium</option>
                          <option value="subscription">Other Bill / Subs</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Link to Account</label>
                        <select 
                          value={newRecurring.accountId} 
                          onChange={(e) => setNewRecurring({ ...newRecurring, accountId: e.target.value })}
                          style={{ fontSize: '0.75rem', padding: '0.35rem 0.5rem' }}
                        >
                          <option value="">Unlinked Balance</option>
                          {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>{acc.institution} - {acc.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.5rem', marginTop: '0.25rem' }}>
                      Save Commitment
                    </button>
                  </form>

                </div>

              </div>
            )}
            
            {activeTxTab === 'sync' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', animation: 'modalSlide 0.25s' }}>
                <div 
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: 'rgba(139, 92, 246, 0.03)', border: '1px solid rgba(139, 92, 246, 0.12)', padding: '0.75rem 1rem', borderRadius: '12px' }}
                  onClick={() => setSyncInstructionsOpen(!syncInstructionsOpen)}
                >
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)' }}>
                    🛡️ Auto-Sync Setup Instructions {syncInstructionsOpen ? '➖' : '➕'}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{syncInstructionsOpen ? 'Hide Details' : 'Show Details'}</span>
                </div>

                {syncInstructionsOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', animation: 'modalSlide 0.2s' }}>
                    <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '14px', lineHeight: '1.4' }}>
                      <h4 style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: '700', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        🛡️ Secure, Private & 100% Local Scraper Agent
                      </h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                        Afloat runs a background script directly on your computer to securely access your statements.
                        Your bank credentials, email login details, and PDF passwords never leave your machine and are not shared with any external server.
                      </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '0.75rem', borderRadius: '12px' }}>
                        <h5 style={{ fontSize: '0.825rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>📧 Bank Statement Email Parser</h5>
                        <p style={{ fontSize: '0.725rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.3' }}>
                          Logs into your email, searches for statements from banks (SBI, HDFC, ICICI), extracts transaction tables from statement emails or PDFs, and merges them into your ledger.
                        </p>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '0.75rem', borderRadius: '12px' }}>
                        <h5 style={{ fontSize: '0.825rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>💼 NSDL CAS Portfolio Reader</h5>
                        <p style={{ fontSize: '0.725rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.3' }}>
                          Reads NSDL/CDSL Consolidated Account Statements (CAS) from your inbox or downloads, parses your stock & mutual fund investments, and syncs Demat balances instantly.
                        </p>
                      </div>
                    </div>

                    <div style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>How to launch the sync agent locally:</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.4)', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#e4e4e7', flexGrow: 1, userSelect: 'all' }}>
                          node scripts/sync-agent.js
                        </code>
                      </div>
                      <span style={{ fontSize: '0.675rem', color: 'var(--text-muted)' }}>
                        Run this command in your repository folder. It runs the scraper agent locally to sync statement emails and Demat investments.
                      </span>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                  <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} onClick={() => setActiveTxTab('list')}>
                    Back to Ledger
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* WIDGET: Local Database Inspector */}
          <div className="card" style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              onClick={() => setDbInspectorOpen(!dbInspectorOpen)}
            >
              <h3 className="card-title" style={{ margin: 0, fontSize: '0.95rem' }}>
                <FileCode size={18} style={{ color: 'var(--accent)' }} />
                My Raw Local Database (Advanced)
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {dbInspectorOpen ? 'Hide ➖' : 'View ➕'}
              </span>
            </div>

            {dbInspectorOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem', animation: 'modalSlide 0.25s' }}>
                <p style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.4' }}>
                  Below is a live view of the database stored on your computer in <code>data/db.json</code>. All changes are written directly to this file.
                </p>

                <div className="form-group" style={{ margin: 0 }}>
                  <input 
                    type="text" 
                    placeholder="Search database fields/values..." 
                    value={dbSearchQuery}
                    onChange={(e) => setDbSearchQuery(e.target.value)}
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
                  />
                </div>

                <div style={{ position: 'relative' }}>
                  <pre style={{ 
                    maxHeight: '220px', 
                    overflowY: 'auto', 
                    background: 'rgba(0, 0, 0, 0.4)', 
                    padding: '0.75rem', 
                    borderRadius: '8px', 
                    border: '1px solid var(--border-color)', 
                    fontSize: '0.7rem', 
                    fontFamily: 'monospace', 
                    color: '#e4e4e7',
                    lineHeight: '1.4',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {getFilteredDbJson()}
                  </pre>
                  <button 
                    className="btn btn-secondary" 
                    style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', fontSize: '0.65rem', padding: '0.2rem 0.4rem' }}
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify({ settings, accounts, goals, transactions }, null, 2));
                      alert('Database contents copied to clipboard!');
                    }}
                  >
                    Copy All
                  </button>
                </div>
              </div>
            )}
          </div>

      </main>

      {/* ----------------- SETTINGS MODAL ----------------- */}
      {settingsOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="card-title-row">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <SettingsIcon size={20} style={{ color: 'var(--accent)' }} />
                Afloat configuration settings
              </h3>
              <button className="delete-btn" onClick={() => setSettingsOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Base Monthly Income</label>
                  <input 
                    type="number" 
                    value={settings.monthlyIncome} 
                    onChange={(e) => setSettings({ ...settings, monthlyIncome: parseFloat(e.target.value) || 0 })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Baseline Fixed Expenses</label>
                  <input 
                    type="number" 
                    value={settings.fixedExpenses} 
                    onChange={(e) => setSettings({ ...settings, fixedExpenses: parseFloat(e.target.value) || 0 })} 
                    required 
                  />
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Currency</label>
                  <select 
                    value={settings.currency} 
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  >
                    <option value="$">USD ($)</option>
                    <option value="€">EUR (€)</option>
                    <option value="£">GBP (£)</option>
                    <option value="₹">INR (₹)</option>
                    <option value="¥">JPY/CNY (¥)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Ollama Connection URL</label>
                  <input 
                    type="text" 
                    value={settings.ollamaUrl} 
                    onChange={(e) => setSettings({ ...settings, ollamaUrl: e.target.value })} 
                    required 
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Ollama LLM Model</label>
                <input 
                  type="text" 
                  value={settings.ollamaModel} 
                  onChange={(e) => setSettings({ ...settings, ollamaModel: e.target.value })} 
                  required 
                  placeholder="e.g. llama3, phi3, mistral"
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem', lineHeight: '1.4' }}>
                  Ensure Ollama is running locally. To setup: 1. Download from <a href="https://ollama.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>ollama.com</a>. 2. Run <code>ollama run {settings.ollamaModel || 'llama3'}</code> in your terminal.
                </span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>Save Settings</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setSettingsOpen(false)}>Cancel</button>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontSize: '0.8rem', padding: '0.45rem' }}
                  onClick={() => {
                    localStorage.removeItem('afloat_tour_completed');
                    setShowTour(true);
                    setTourStep(0);
                    setSettingsOpen(false);
                  }}
                >
                  🔄 Restart Walkthrough Tour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- GOAL CREATE/EDIT MODAL ----------------- */}
      {goalModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="card-title-row">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PiggyBank size={20} style={{ color: 'var(--accent)' }} />
                {newGoal.id ? 'Modify savings goal' : 'Add new savings goal'}
              </h3>
              <button className="delete-btn" onClick={() => setGoalModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveGoal} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div className="form-group">
                <label>Goal Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Travel Out of Country" 
                  value={newGoal.name} 
                  onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })} 
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Target Amount ({settings.currency})</label>
                  <input 
                    type="number" 
                    placeholder="2000" 
                    value={newGoal.targetAmount} 
                    onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Current Saved Balance ({settings.currency})</label>
                  <input 
                    type="number" 
                    placeholder="0" 
                    value={newGoal.currentAmount} 
                    onChange={(e) => setNewGoal({ ...newGoal, currentAmount: e.target.value })} 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Target Date</label>
                  <input 
                    type="date" 
                    value={newGoal.targetDate} 
                    onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select 
                    value={newGoal.priority} 
                    onChange={(e) => setNewGoal({ ...newGoal, priority: parseInt(e.target.value, 10) as 1 | 2 | 3 })}
                  >
                    <option value="1">High Priority</option>
                    <option value="2">Medium Priority</option>
                    <option value="3">Low Priority</option>
                  </select>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>
                  {newGoal.id ? 'Update Goal Details' : 'Initialize Savings Goal'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setGoalModalOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- ADD ACCOUNT MODAL ----------------- */}
      {accountModalOpen && (
        <div className="modal-overlay" onClick={() => setAccountModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CreditCard size={20} style={{ color: 'var(--accent)' }} />
                Register new account / card
              </h3>
              <button className="delete-btn" onClick={() => setAccountModalOpen(false)} style={{ padding: '0.25rem' }}>
                <X size={20} />
              </button>
            </div>

            <div className="tab-container" style={{ margin: '0 0 1rem 0', scale: '1' }}>
              <button className={`tab-btn ${accountModalTab === 'csv' ? 'active' : ''}`} onClick={() => setAccountModalTab('csv')}>📊 Bulk CSV Import (Recommended)</button>
              <button className={`tab-btn ${accountModalTab === 'auto' ? 'active' : ''}`} onClick={() => setAccountModalTab('auto')}>🤖 Automated bank sync</button>
              <button className={`tab-btn ${accountModalTab === 'single' ? 'active' : ''}`} onClick={() => setAccountModalTab('single')}>Add Single (Manual)</button>
            </div>

            {accountModalTab === 'auto' && (
              <form onSubmit={handleAddAccount} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(6, 182, 212, 0.06)', border: '1px solid rgba(6, 182, 212, 0.15)', borderRadius: '14px', fontSize: '0.825rem', color: '#a5f3fc', lineHeight: '1.4' }}>
                  <strong style={{ color: 'var(--accent)', display: 'block', marginBottom: '0.25rem' }}>🔒 How the Automated Local Agent Works:</strong>
                  <ol style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <li><strong>Offline Storage:</strong> Your credentials are saved strictly inside your local <code>data/db.json</code> file. They never leave your computer.</li>
                    <li><strong>Playwright Scraper:</strong> Clicking 'Sync' fires a local Chrome instance that logs in and exports statements for you.</li>
                    <li><strong>Session-Sharing:</strong> It reads your local Chrome profile so cookies are preserved, bypassing bank 2FA/OTP checks after the first run.</li>
                  </ol>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Account Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Chase checking" 
                      value={newAccount.name} 
                      onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Institution / Bank</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Chase" 
                      value={newAccount.institution} 
                      onChange={(e) => setNewAccount({ ...newAccount, institution: e.target.value })} 
                      required 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Account Type</label>
                    <select value={newAccount.type} onChange={(e) => setNewAccount({ ...newAccount, type: e.target.value as any })}>
                      <option value="checking">Checking / UPI (Asset)</option>
                      <option value="savings">Savings Account (Asset)</option>
                      <option value="stock">Equity / Demat Shares (Asset)</option>
                      <option value="dmat">Mutual Fund Portfolio (Asset)</option>
                      <option value="fd">Fixed Deposit / FD (Asset)</option>
                      <option value="gold">Gold Investment (Asset)</option>
                      <option value="epf_ppf">EPF / PPF Balance (Asset)</option>
                      <option value="credit_card">Credit Card (Liability)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Starting Balance</label>
                    <input 
                      type="number" 
                      placeholder="0.00" 
                      value={newAccount.currentBalance} 
                      onChange={(e) => setNewAccount({ ...newAccount, currentBalance: e.target.value })} 
                      required 
                    />
                  </div>
                </div>

                {newAccount.type !== 'credit_card' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label>Bank Username / ID</label>
                      <input 
                        type="text" 
                        placeholder="ID used to login" 
                        value={newAccount.username || ''} 
                        onChange={(e) => setNewAccount({ ...newAccount, username: e.target.value })} 
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Bank Password</label>
                      <input 
                        type="password" 
                        placeholder="Password used to login" 
                        value={newAccount.password || ''} 
                        onChange={(e) => setNewAccount({ ...newAccount, password: e.target.value })} 
                        required
                      />
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setAccountModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Enable Automated Sync
                  </button>
                </div>
              </form>
            )}

            {accountModalTab === 'single' && (
              <form onSubmit={handleAddAccount} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Account Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Pocket Cash" 
                      value={newAccount.name} 
                      onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Institution / Bank</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Cash Ledger" 
                      value={newAccount.institution} 
                      onChange={(e) => setNewAccount({ ...newAccount, institution: e.target.value })} 
                      required 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Account Type</label>
                    <select value={newAccount.type} onChange={(e) => setNewAccount({ ...newAccount, type: e.target.value as any })}>
                      <option value="checking">Checking / UPI (Asset)</option>
                      <option value="savings">Savings Account (Asset)</option>
                      <option value="stock">Equity / Demat Shares (Asset)</option>
                      <option value="dmat">Mutual Fund Portfolio (Asset)</option>
                      <option value="fd">Fixed Deposit / FD (Asset)</option>
                      <option value="gold">Gold Investment (Asset)</option>
                      <option value="epf_ppf">EPF / PPF Balance (Asset)</option>
                      <option value="credit_card">Credit Card (Liability)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Starting Balance</label>
                    <input 
                      type="number" 
                      placeholder="0.00" 
                      value={newAccount.currentBalance} 
                      onChange={(e) => setNewAccount({ ...newAccount, currentBalance: e.target.value })} 
                      required 
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setAccountModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Account
                  </button>
                </div>
              </form>
            )}

            {accountModalTab === 'csv' && (
              <form onSubmit={handleBulkAccountImport} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '14px', fontSize: '0.825rem', color: '#e9d5ff', lineHeight: '1.4' }}>
                  <strong style={{ color: 'var(--accent)', display: 'block', marginBottom: '0.25rem' }}>💡 Recommended Option:</strong>
                  Paste all your checking, savings, stocks, and dmat investment credentials here in bulk. The automated local Playwright agent will securely read this registry and sequentially loop through all login credentials to fetch your statements automatically!
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Paste CSV lines from Excel/Sheets. 
                  Format: <code>Name, Institution, Type, Starting Balance, [Username], [Password]</code>
                </p>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace', lineHeight: '1.4' }}>
                  Types: checking | savings | credit_card | stock | dmat
                  <br />Note: Credit cards (and manually managed portfolios) do not require Username or Password columns.
                  <br />Example:
                  <br />Chase checking, Chase, checking, 4500.00, user_123, pass_abc
                  <br />Apple Stock, Robinhood, stock, 15000.00, user_robin, pass_robin
                  <br />Sapphire Visa Card, Chase, credit_card, -1200.00
                </div>

                <div className="form-group">
                  <textarea 
                    rows={6} 
                    placeholder="Robinhood Stock,Robinhood,stock,12000&#10;Primary Savings,Wells Fargo,savings,5000" 
                    value={bulkAccountCsv}
                    onChange={(e) => setBulkAccountCsv(e.target.value)}
                    required
                    style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}
                  />
                </div>

                {bulkAccountStatus.message && (
                  <div style={{ fontSize: '0.85rem', color: bulkAccountStatus.success ? 'var(--success)' : bulkAccountStatus.success === false ? 'var(--danger)' : 'var(--text-primary)' }}>
                    {bulkAccountStatus.message}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => { setBulkAccountCsv(''); setAccountModalOpen(false); }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Import Accounts CSV
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ----------------- INTERACTIVE TOUR WALKTHROUGH ----------------- */}
      {showTour && (
        <>
          <div className="tour-backdrop" onClick={() => {
            localStorage.setItem('afloat_tour_completed', 'true');
            setShowTour(false);
          }} />
          
          <div className="tour-box">
            <div className="tour-header">
              <span className="tour-title">
                {tourStep === 0 && '📊 Net Worth & Savings Runway'}
                {tourStep === 1 && '🎯 Interactive Going Out Simulator'}
                {tourStep === 2 && '🤖 Private Local AI Advisor'}
                {tourStep === 3 && '💳 Ledger & Auto Scraping'}
              </span>
              <span className="tour-step-indicator">Step {tourStep + 1} of 4</span>
            </div>
            
            <div className="tour-body">
              {tourStep === 0 && (
                <>
                  These summary stats present your financial cockpit:
                  <ul style={{ margin: '0.5rem 0 0 1.25rem', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <li><strong>Net Worth</strong>: Combined cash balances from your accounts minus credit card debt.</li>
                    <li><strong>Burn Rate</strong>: Fixed costs (rent, bills) plus average discretionary spending.</li>
                    <li><strong>Savings Runway</strong>: Months remaining before cash exhaustion under your current burn rate.</li>
                  </ul>
                </>
              )}
              {tourStep === 1 && (
                <>
                  This simulator calculates discretionary purchase runway impacts:
                  <ul style={{ margin: '0.5rem 0 0 1.25rem', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <li>Drag the slider to test the impact of spending cash.</li>
                    <li>See how many days of delay it introduces for your goals in real time.</li>
                  </ul>
                </>
              )}
              {tourStep === 2 && (
                <>
                  Ask the private advisor questions regarding budgeting, bankruptcy risk, or savings timelines. 
                  <br /><br />
                  If Ollama is running on your machine, it communicates with your local model. Otherwise, it defaults to built-in rule heuristics.
                </>
              )}
              {tourStep === 3 && (
                <>
                  Review and import transactions in the main ledger panel:
                  <ul style={{ margin: '0.5rem 0 0 1.25rem', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <li>Add single transactions manually or paste raw CSV lists.</li>
                    <li>Use <strong>sync-agent.js</strong> template scripts to automatically scrape logins and statement files using local browser profiles.</li>
                  </ul>
                </>
              )}
            </div>
            
            <div className="tour-footer">
              <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }} onClick={() => {
                localStorage.setItem('afloat_tour_completed', 'true');
                setShowTour(false);
              }}>
                Skip Tour
              </button>
              
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {tourStep > 0 && (
                  <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }} onClick={() => setTourStep(tourStep - 1)}>
                    Back
                  </button>
                )}
                {tourStep < 3 ? (
                  <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }} onClick={() => setTourStep(tourStep + 1)}>
                    Next Step
                  </button>
                ) : (
                  <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }} onClick={() => {
                    localStorage.setItem('afloat_tour_completed', 'true');
                    setShowTour(false);
                  }}>
                    Got it!
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------- AI CO-PILOT FLOATING DRAWER ----------------- */}
      {!aiDrawerOpen && (
        <div 
          style={{ 
            position: 'fixed', 
            bottom: '6.25rem', 
            right: '2rem', 
            zIndex: 99, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'flex-end',
            animation: 'floatBounce 3s ease-in-out infinite'
          }}
        >
          <div 
            onClick={() => setAiDrawerOpen(true)}
            style={{ 
              background: 'rgba(139, 92, 246, 0.95)', 
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.15)', 
              padding: '0.45rem 0.85rem', 
              borderRadius: '16px', 
              boxShadow: '0 8px 24px rgba(139, 92, 246, 0.35)',
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: 'white',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              position: 'relative'
            }}
            className="ai-speech-bubble"
          >
            💬 Yo! I'm your finance bro, ask me anything!
            {/* Speech bubble arrow pointer */}
            <div style={{
              position: 'absolute',
              bottom: '-6px',
              right: '22px',
              width: '12px',
              height: '12px',
              background: 'rgba(139, 92, 246, 0.95)',
              borderRight: '1px solid rgba(255, 255, 255, 0.15)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
              transform: 'rotate(45deg)'
            }} />
          </div>
        </div>
      )}

      <button 
        id="tour-advisor" 
        className={`ai-float-btn ${showTour && tourStep === 2 ? 'tour-highlight' : ''}`}
        onClick={() => setAiDrawerOpen(true)}
        title="Open AI Personal Finance Advisor"
      >
        <Bot size={28} />
      </button>

      {aiDrawerOpen && (
        <>
          <div className="ai-drawer-overlay" onClick={() => setAiDrawerOpen(false)} />
          <div className={`ai-drawer open`}>
            <div className="ai-drawer-header">
              <h3 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1rem' }}>
                <Bot size={20} style={{ color: 'var(--accent)' }} />
                Afloat Financial Co-Pilot
              </h3>
              <button 
                type="button" 
                className="delete-btn" 
                style={{ fontSize: '1.2rem', padding: '0.2rem 0.5rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} 
                onClick={() => setAiDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="ai-drawer-body">
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.4' }}>
                I'm your private finance bro. Let's analyze your savings targets, fixed bill shares, and UPI spends locally.
              </p>

              <div className="ai-chat-history" style={{ flexGrow: 1, maxHeight: 'calc(100vh - 280px)', overflowY: 'auto' }}>
                {chatHistory.map((bubble, idx) => (
                  <div key={idx} className={`chat-bubble ${bubble.role}`}>
                    {bubble.role === 'ai' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 700 }}>
                        <span>Afloat Advisor</span>
                        <span>Source: {bubble.provider}</span>
                      </div>
                    )}
                    <div style={{ whiteSpace: 'pre-line' }}>{bubble.content}</div>
                  </div>
                ))}
                
                {chatLoading && (
                  <div className="chat-bubble ai" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <Bot size={14} className="animate-spin" />
                    <span>Analyzing budget ledger lines...</span>
                  </div>
                )}
              </div>

              {/* Quick shortcuts for user */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.7rem', padding: '0.3rem 0.5rem' }}
                  onClick={(e) => handleChatSubmit(undefined, 'Analyze my runway and risk of bankruptcy')}
                >
                  Bankruptcy Risk
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.7rem', padding: '0.3rem 0.5rem' }}
                  onClick={(e) => handleChatSubmit(undefined, 'Am I saving enough for my active goals?')}
                >
                  Goals Progress
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.7rem', padding: '0.3rem 0.5rem' }}
                  onClick={(e) => handleChatSubmit(undefined, 'Show categories where I spend the most')}
                >
                  Top Spends
                </button>
              </div>
            </div>

            <div className="ai-drawer-footer">
              <div className="chat-input-row" style={{ margin: 0 }}>
                <input 
                  type="text" 
                  placeholder="Ask advisor..." 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChatSubmit()}
                  disabled={chatLoading}
                  style={{ fontSize: '0.8rem', padding: '0.5rem 0.75rem' }}
                />
                <button className="btn btn-primary" style={{ padding: '0.5rem' }} onClick={() => handleChatSubmit()} disabled={chatLoading}>
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

    </div>
  );
}

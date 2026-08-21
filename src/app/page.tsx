'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Cpu,
  Sparkles,
  RefreshCw,
  Square,
  Download,
  Check
} from 'lucide-react';
import { Transaction, FinancialGoal, Settings, Account } from '@/lib/db';
import { MarkdownRenderer } from '@/lib/MarkdownRenderer';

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
  const [activeTxTab, setActiveTxTab] = useState<'list' | 'add' | 'csv'>('list');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState<'auto' | 'single' | 'csv'>('csv');
  const [selectedTxIds, setSelectedTxIds] = useState<string[]>([]);
  const [filterAccountId, setFilterAccountId] = useState<string>('all');
  const [importAccountId, setImportAccountId] = useState<string>('');
  const [bulkAccountCsv, setBulkAccountCsv] = useState('');
  const [bulkAccountStatus, setBulkAccountStatus] = useState<{ success?: boolean; message?: string }>({});

  // Onboarding Wizard States
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState({
    currency: '$',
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
  
  // AI Advisor States
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [modelStatus, setModelStatus] = useState<{
    connected: boolean;
    provider: 'ollama' | 'openai-compatible' | 'none';
    activeModel: string;
    availableModels: string[];
  }>({
    connected: false,
    provider: 'none',
    activeModel: 'llama3',
    availableModels: [],
  });
  const [selectedModel, setSelectedModel] = useState<string>('llama3');
  const abortControllerRef = useRef<AbortController | null>(null);

  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'ai'; content: string; provider?: string; model?: string; streaming?: boolean }>>([
    {
      role: 'ai',
      content: "### 👋 Hello! I am your Private Local Financial Advisor.\nI analyze your spending habits, monthly runway, recurring subscriptions, and bankruptcy risks **100% on your machine**.\n\nAsk me anything about your finances or choose a quick analysis below:\n\n* **'Analyze my emergency runway & bankruptcy risk'**\n* **'Check my goals feasibility'**\n* **'Audit my subscriptions and recurring expenses'**\n* **'Give me a 30-day budget optimization plan'**",
      provider: 'local-analytics-engine',
      model: 'heuristics'
    }
  ]);
  
  // Forms States
  const [newTx, setNewTx] = useState({
    title: '',
    category: 'Discretionary',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    date: new Date().toISOString().split('T')[0],
    accountId: ''
  });

  const [newAccount, setNewAccount] = useState({
    name: '',
    institution: '',
    type: 'checking' as 'checking' | 'savings' | 'credit_card' | 'stock' | 'dmat',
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

  // ----------------------------------------------------
  // DATA FETCHING & SYNCHRONIZATION
  // ----------------------------------------------------
  const fetchModelStatus = async () => {
    try {
      const res = await fetch('/api/advisor/models');
      const data = await res.json();
      if (data.success) {
        setModelStatus({
          connected: data.connected,
          provider: data.provider,
          activeModel: data.activeModel,
          availableModels: data.availableModels || [],
        });
        if (data.activeModel) {
          setSelectedModel(data.activeModel);
        }
      }
    } catch (e) {
      console.error('Failed to probe local LLM daemon:', e);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch settings
      const settingsRes = await fetch('/api/settings');
      const settingsData = await settingsRes.json();
      if (settingsData.success) {
        setSettings(settingsData.settings);
        if (settingsData.settings.ollamaModel) {
          setSelectedModel(settingsData.settings.ollamaModel);
        }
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

      // Probe local model status
      await fetchModelStatus();
    } catch (err) {
      console.error('Failed to sync local data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Close modals on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
        setGoalModalOpen(false);
        setAccountModalOpen(false);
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
    if (filterAccountId === 'all') return true;
    if (filterAccountId === 'unlinked') return !tx.accountId;
    return tx.accountId === filterAccountId;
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
          accountId: ''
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

  // Stop active token generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setChatLoading(false);
    setChatHistory(prev => {
      const updated = [...prev];
      if (updated.length > 0 && updated[updated.length - 1].role === 'ai') {
        updated[updated.length - 1].streaming = false;
      }
      return updated;
    });
  };

  // Export advisory report to local Markdown file
  const handleExportChat = () => {
    let report = `# Afloat Local Financial Advisory Report\n*Generated locally on ${new Date().toLocaleString()}*\n\n---\n\n`;
    chatHistory.forEach(item => {
      if (item.role === 'user') {
        report += `### 👤 User Query:\n${item.content}\n\n`;
      } else {
        report += `### 🤖 Afloat Advisor (${item.provider || 'local'} - ${item.model || 'analytics'}):\n${item.content}\n\n---\n\n`;
      }
    });

    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `afloat_advisory_report_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Clear chat history
  const handleClearChat = () => {
    if (confirm('Clear local chat history?')) {
      setChatHistory([
        {
          role: 'ai',
          content: "### 👋 Conversation Cleared\nHow else can I assist with your personal runway, goals, or budgeting calculations today?",
          provider: 'local-analytics-engine',
          model: 'heuristics'
        }
      ]);
    }
  };

  // Submit AI Prompt with Real-Time Token Streaming
  const handleChatSubmit = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = customPrompt || chatInput;
    if (!promptToSend.trim() || chatLoading) return;
    
    // Add user message
    const userBubble = { role: 'user' as const, content: promptToSend };
    
    // Add initial placeholder AI bubble for streaming
    const initialAiBubble = {
      role: 'ai' as const,
      content: '',
      provider: modelStatus.connected ? modelStatus.provider : 'heuristics',
      model: selectedModel,
      streaming: true,
    };

    setChatHistory(prev => [...prev, userBubble, initialAiBubble]);
    setChatInput('');
    setChatLoading(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptToSend,
          model: selectedModel,
          stream: true,
        }),
        signal: abortController.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error('Failed to start stream');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = '';
      let detectedProvider = modelStatus.connected ? modelStatus.provider : 'heuristics';
      let detectedModel = selectedModel;
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;
          const jsonStr = trimmed.replace(/^data: /, '').trim();

          try {
            const data = JSON.parse(jsonStr);

            if (data.type === 'start') {
              detectedProvider = data.provider || detectedProvider;
              detectedModel = data.model || detectedModel;
            } else if (data.type === 'token' && data.content) {
              accumulatedContent += data.content;
              setChatHistory(prev => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx].role === 'ai') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: accumulatedContent,
                    provider: detectedProvider,
                    model: detectedModel,
                    streaming: true,
                  };
                }
                return updated;
              });
            } else if (data.type === 'done') {
              detectedProvider = data.provider || detectedProvider;
              detectedModel = data.model || detectedModel;
            }
          } catch {
            // Chunk parse boundary
          }
        }
      }

      // Mark streaming complete
      setChatHistory(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        if (lastIdx >= 0 && updated[lastIdx].role === 'ai') {
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: accumulatedContent || 'No output generated.',
            provider: detectedProvider,
            model: detectedModel,
            streaming: false,
          };
        }
        return updated;
      });

    } catch (err: any) {
      if (err.name === 'AbortError') {
        // User clicked stop
      } else {
        setChatHistory(prev => {
          const updated = [...prev];
          const lastIdx = updated.length - 1;
          if (lastIdx >= 0 && updated[lastIdx].role === 'ai') {
            updated[lastIdx] = {
              ...updated[lastIdx],
              content: 'Encountered a local connection error. Please verify your local Ollama daemon or continue in offline rules mode.',
              provider: 'error',
              streaming: false,
            };
          }
          return updated;
        });
      }
    } finally {
      setChatLoading(false);
      abortControllerRef.current = null;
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
                      <option value="checking">Checking Account (Asset)</option>
                      <option value="savings">Savings Account (Asset)</option>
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

      {/* ----------------- SUMMARY CARDS ----------------- */}
      <section className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Net Worth</span>
          <span className={`stat-value ${balance >= 0 ? 'healthy' : 'danger'}`}>
            {settings.currency}{balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="stat-sub">Liquid cash on hand</span>
        </div>
        
        <div className="stat-card">
          <span className="stat-label">Monthly Burn Rate</span>
          <span className="stat-value info">
            {settings.currency}{burnRate.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </span>
          <span className="stat-sub">Recent 30-day burn + Fixed</span>
        </div>
        
        <div className="stat-card">
          <span className="stat-label">Savings Runway</span>
          <span className={`stat-value ${runwayMonths >= 3 ? 'healthy' : runwayMonths >= 1.5 ? 'warning' : 'danger'}`}>
            {runwayMonths > 99 ? '∞' : `${runwayMonths.toFixed(1)} mo`}
          </span>
          <span className="stat-sub">Time before cash exhaustion</span>
        </div>
        
        <div className="stat-card">
          <span className="stat-label">Savings Rate</span>
          <span className={`stat-value ${monthlySavingsRate >= 0 ? 'healthy' : 'danger'}`}>
            {settings.currency}{monthlySavingsRate.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
          </span>
          <span className="stat-sub">{monthlySavingsRate >= 0 ? 'Surplus income stream' : 'Deficit burn trajectory'}</span>
        </div>
      </section>

      {/* ----------------- CORE DASHBOARD GRID ----------------- */}
      <main className="dashboard-grid">
        
        {/* LEFT COLUMN: Simulator, Goals, Transactions */}
        <div className="main-column">
          
          {/* WIDGET 0: Registered Accounts & Cards */}
          <div className="card">
            <div className="card-title-row">
              <h3 className="card-title">
                <CreditCard size={18} style={{ color: 'var(--accent)' }} />
                Registered bank accounts & credit cards
              </h3>
              <button className="btn btn-primary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', height: 'auto' }} onClick={() => setAccountModalOpen(true)}>
                <Plus size={14} /> Add Account
              </button>
            </div>
            
            {accounts.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No accounts registered. Click Add Account to register credit cards or checking balances.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                {accounts.map(acc => {
                  const accLedgerBalance = transactions
                    .filter(t => t.accountId === acc.id)
                    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
                  const displayBalance = acc.currentBalance + accLedgerBalance;
                  
                  return (
                    <div key={acc.id} className={`account-mini-card ${acc.type}`}>
                      <div className="account-mini-header">
                        <span>{acc.institution}</span>
                        <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.8 }}>
                          {acc.type.replace('_', ' ')}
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
                })}
              </div>
            )}
          </div>

          {/* WIDGET 1: Discretionary spend Simulator */}
          <div className="card">
            <div className="card-title-row">
              <h3 className="card-title">
                <Activity size={18} style={{ color: 'var(--accent)' }} />
                Interactive "Going Out" simulator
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
                  <span>Simulate Purchase Amount</span>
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
                  <h4>Simulated Impact Projections</h4>
                  <div className="sim-metrics-grid">
                    <div className="sim-metric-card">
                      <span className="sim-metric-label">New Net Worth</span>
                      <div className={`sim-metric-value ${simulatedBalance >= 0 ? '' : 'danger'}`} style={{ color: simulatedBalance <= 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                        {settings.currency}{simulatedBalance.toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="sim-metric-card">
                      <span className="sim-metric-label">New Runway</span>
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
                Active Financial Goals ({goals.length})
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
          <div className="card">
            <div className="card-title-row">
              <h3 className="card-title">
                <FileSpreadsheet size={18} style={{ color: 'var(--accent)' }} />
                Ledger & transaction importer
              </h3>
              
              {selectedTxIds.length > 0 && activeTxTab === 'list' && (
                <button className="btn btn-danger" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', animation: 'modalSlide 0.2s' }} onClick={handleBulkDelete}>
                  <Trash2 size={12} /> Delete Selected ({selectedTxIds.length})
                </button>
              )}

              <div className="tab-container" style={{ margin: 0, scale: '0.9' }}>
                <button className={`tab-btn ${activeTxTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTxTab('list')}>List</button>
                <button className={`tab-btn ${activeTxTab === 'add' ? 'active' : ''}`} onClick={() => setActiveTxTab('add')}>Manual</button>
                <button className={`tab-btn ${activeTxTab === 'csv' ? 'active' : ''}`} onClick={() => setActiveTxTab('csv')}>Paste CSV</button>
              </div>
            </div>

            {/* TAB 1: Ledger list */}
            {activeTxTab === 'list' && (
              <div className="tx-table-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Showing {visibleTransactions.length} of {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Filter Account:</span>
                    <select 
                      value={filterAccountId} 
                      onChange={(e) => setFilterAccountId(e.target.value)}
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer' }}
                    >
                      <option value="all">All Accounts</option>
                      <option value="unlinked">Unlinked (General Cash)</option>
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.institution} - {acc.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {visibleTransactions.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No transactions matched this filter. Add some manually or sync statements.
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
                      <option value="Rent">Rent & Mortgage</option>
                      <option value="Dining Out">Dining Out</option>
                      <option value="Transport">Transport & Gas</option>
                      <option value="Utilities">Utilities & Bills</option>
                      <option value="Entertainment">Entertainment & Subscriptions</option>
                      <option value="Salary">Salary & Income Source</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Link to Account</label>
                    <select value={newTx.accountId || ''} onChange={(e) => setNewTx({ ...newTx, accountId: e.target.value || '' })}>
                      <option value="">Unlinked (General Cash)</option>
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.institution} - {acc.name}</option>
                      ))}
                    </select>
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

          </div>

        </div>

        {/* RIGHT COLUMN: AI Financial Advisor */}
        <div className="sidebar-column">
          
          <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="card-title-row">
              <h3 className="card-title">
                <Bot size={18} style={{ color: 'var(--accent)' }} />
                Local AI Advisor Console
              </h3>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button className="chat-action-btn" onClick={handleExportChat} title="Export Markdown Report">
                  <Download size={13} /> Export
                </button>
                <button className="chat-action-btn" onClick={handleClearChat} title="Clear Chat History">
                  <Trash2 size={13} /> Clear
                </button>
              </div>
            </div>
            
            <div className="ai-console">
              {/* Local Connection Status Header */}
              <div className="ai-header-status">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {modelStatus.connected ? (
                    <span className={`status-badge ${modelStatus.provider}`}>
                      <span className="pulse-dot" />
                      {modelStatus.provider === 'ollama' ? 'Ollama Online' : 'LM Studio Online'}
                    </span>
                  ) : (
                    <span className="status-badge heuristics">
                      <span className="pulse-dot" />
                      Offline Analytics Engine
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {modelStatus.availableModels.length > 0 ? (
                    <select 
                      className="model-selector-mini"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                    >
                      {modelStatus.availableModels.map((m, idx) => (
                        <option key={idx} value={m}>{m}</option>
                      ))}
                    </select>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      Model: <strong>{selectedModel}</strong>
                    </span>
                  )}

                  <button 
                    className="chat-action-btn" 
                    onClick={fetchModelStatus} 
                    title="Refresh local model connection"
                    style={{ padding: '0.2rem' }}
                  >
                    <RefreshCw size={12} />
                  </button>
                </div>
              </div>

              {/* Chat Message History */}
              <div className="ai-chat-history">
                {chatHistory.map((bubble, idx) => (
                  <div key={idx} className={`chat-bubble ${bubble.role}`}>
                    {bubble.role === 'ai' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 700 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent)' }}>
                          <Sparkles size={11} /> Afloat Advisor
                        </span>
                        <span>
                          {bubble.provider ? `${bubble.provider} (${bubble.model || 'v1'})` : '100% Local'}
                        </span>
                      </div>
                    )}
                    
                    {bubble.role === 'user' ? (
                      <div style={{ whiteSpace: 'pre-line' }}>{bubble.content}</div>
                    ) : (
                      <div>
                        <MarkdownRenderer content={bubble.content} />
                        {bubble.streaming && <span className="cursor-blink" />}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Chat Input & Streaming Controls */}
              <div className="chat-input-row">
                <input 
                  type="text" 
                  placeholder={chatLoading ? "Advisor is generating analysis..." : "Ask your private financial advisor..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !chatLoading && handleChatSubmit()}
                  disabled={chatLoading}
                />
                
                {chatLoading ? (
                  <button 
                    className="btn btn-danger" 
                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', display: 'flex', gap: '0.25rem' }} 
                    onClick={handleStopGeneration}
                    title="Stop Generating"
                  >
                    <Square size={13} /> Stop
                  </button>
                ) : (
                  <button className="btn btn-primary" style={{ padding: '0.5rem' }} onClick={() => handleChatSubmit()} disabled={chatLoading}>
                    <Send size={14} />
                  </button>
                )}
              </div>
            </div>
            
            {/* Quick Strategic Prompts */}
            <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button 
                className="btn btn-secondary" 
                style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
                onClick={() => handleChatSubmit(undefined, 'Analyze my liquid runway, monthly burn, and bankruptcy risk')}
              >
                🚨 Bankruptcy Risk
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
                onClick={() => handleChatSubmit(undefined, 'Am I saving enough for my active financial goals?')}
              >
                🎯 Goals Feasibility
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
                onClick={() => handleChatSubmit(undefined, 'Audit my subscriptions, recurring bills, and regular expenses')}
              >
                🔄 Subscriptions Audit
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
                onClick={() => handleChatSubmit(undefined, 'Give me an actionable 30-day budget optimization plan')}
              >
                💡 30-Day Budget Plan
              </button>
            </div>
            
          </div>
          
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
              
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>Save Settings</button>
                <button type="button" className="btn btn-secondary" onClick={() => setSettingsOpen(false)}>Cancel</button>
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
                      <option value="checking">Checking (Asset)</option>
                      <option value="savings">Savings (Asset)</option>
                      <option value="credit_card">Credit Card (Liability)</option>
                      <option value="stock">Stock Holdings (Asset)</option>
                      <option value="dmat">Dmat Investments (Asset)</option>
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
                      <option value="checking">Checking (Asset)</option>
                      <option value="savings">Savings (Asset)</option>
                      <option value="credit_card">Credit Card (Liability)</option>
                      <option value="stock">Stock Holdings (Asset)</option>
                      <option value="dmat">Dmat Investments (Asset)</option>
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

    </div>
  );
}

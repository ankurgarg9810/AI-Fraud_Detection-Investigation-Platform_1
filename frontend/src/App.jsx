import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TransactionModal from './components/TransactionModal';
import InvestigationModal from './components/InvestigationModal';
import { api, getAuthToken, setAuthToken } from './services/api';

// Code-split secondary pages so the initial Dashboard/Login bundle loads fast
const Transactions = lazy(() => import('./pages/Transactions'));
const Simulator = lazy(() => import('./pages/Simulator'));
const Investigations = lazy(() => import('./pages/Investigations'));
const ModelInsights = lazy(() => import('./pages/ModelInsights'));
const TestCaseLab = lazy(() => import('./pages/TestCaseLab'));
const NetworkGraph = lazy(() => import('./pages/NetworkGraph'));
const AuditLog = lazy(() => import('./pages/AuditLog'));

function PageSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-24 rounded-2xl bg-slate-900/60 border border-slate-800/60" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-32 rounded-2xl bg-slate-900/60 border border-slate-800/60" />
        <div className="h-32 rounded-2xl bg-slate-900/60 border border-slate-800/60" />
        <div className="h-32 rounded-2xl bg-slate-900/60 border border-slate-800/60" />
      </div>
      <div className="h-72 rounded-2xl bg-slate-900/60 border border-slate-800/60" />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [demoAccounts, setDemoAccounts] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [simulatorPayload, setSimulatorPayload] = useState(null);
  const [liveMode, setLiveMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await api.getDashboard();
      setDashboardData(res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Verify existing session on mount
  useEffect(() => {
    const init = async () => {
      try {
        const accountsRes = await api.getDemoAccounts().catch(() => ({ accounts: [] }));
        setDemoAccounts(accountsRes.accounts || []);

        const token = getAuthToken();
        if (token) {
          const me = await api.getMe();
          setUser(me.user);
          setActiveTab(me.user?.default_tab || 'dashboard');
        }
      } catch {
        setAuthToken(null);
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };
    init();
  }, []);

  // Fetch dashboard once authenticated
  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user, loadDashboard]);

  // Optional live sync interval
  useEffect(() => {
    if (!user || !liveMode) return;
    const id = setInterval(() => {
      loadDashboard();
    }, 10000);
    return () => clearInterval(id);
  }, [user, liveMode, loadDashboard]);

  const handleAuthenticated = (token, authenticatedUser) => {
    setAuthToken(token);
    setUser(authenticatedUser);
    setActiveTab(authenticatedUser?.default_tab || 'dashboard');
  };

  const handleSwitchAccount = async (account) => {
    try {
      const res = await api.demoLogin(account.id);
      handleAuthenticated(res.token, res.user);
    } catch (err) {
      alert('Failed to switch account: ' + err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout network failure and clear local session anyway
    }
    setAuthToken(null);
    setUser(null);
    setDashboardData(null);
    setSelectedTransaction(null);
    setSelectedCaseId(null);
    setLiveMode(false);
  };

  const handleOpenTransaction = async (txn) => {
    try {
      const full = await api.getTransactionById(txn.id);
      setSelectedTransaction(full);
    } catch {
      setSelectedTransaction(txn);
    }
  };

  const handleOpenCase = (caseId) => {
    setSelectedCaseId(caseId);
    setSelectedTransaction(null);
  };

  const handleOpenInSimulator = (payload) => {
    setSimulatorPayload({ ...payload });
    setActiveTab('simulator');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-gray-950 text-gray-300 flex items-center justify-center text-xs font-mono">
        Initializing FraudShield AI security session...
      </div>
    );
  }

  if (!user) {
    return <Login onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="flex h-screen bg-[#050811] text-slate-100 overflow-hidden font-sans relative">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden min-w-0">
        <Navbar
          activeTab={activeTab}
          onRefresh={loadDashboard}
          isRefreshing={isRefreshing}
          user={user}
          demoAccounts={demoAccounts}
          onSwitchAccount={handleSwitchAccount}
          onLogout={handleLogout}
          onNavigate={setActiveTab}
          liveMode={liveMode}
          onToggleLiveMode={() => setLiveMode((v) => !v)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-cyber-grid relative">
          <div className="pointer-events-none fixed top-0 right-0 w-[32rem] h-[32rem] bg-blue-600/5 rounded-full blur-3xl" />
          <div className="max-w-7xl mx-auto pb-12 relative z-10 animate-fade-up">
            <Suspense fallback={<PageSkeleton />}>
              {activeTab === 'dashboard' && (
                <Dashboard
                  data={dashboardData}
                  onSelectTransaction={handleOpenTransaction}
                  onOpenCase={handleOpenCase}
                  onNavigate={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'transactions' && (
                <Transactions onSelectTransaction={handleOpenTransaction} />
              )}

              {activeTab === 'simulator' && (
                <Simulator
                  onTransactionCreated={loadDashboard}
                  initialPayload={simulatorPayload}
                />
              )}

              {activeTab === 'test-cases' && (
                <TestCaseLab
                  onOpenInSimulator={handleOpenInSimulator}
                  onTransactionCreated={loadDashboard}
                />
              )}

              {activeTab === 'network' && (
                <NetworkGraph onSelectTransaction={handleOpenTransaction} />
              )}

              {activeTab === 'investigations' && (
                <Investigations onSelectCase={handleOpenCase} />
              )}

              {activeTab === 'model-insights' && (
                <ModelInsights />
              )}

              {activeTab === 'audit' && (
                <AuditLog />
              )}
            </Suspense>
          </div>
        </main>
      </div>

      {/* Modals */}
      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onOpenInvestigation={handleOpenCase}
          onRefresh={loadDashboard}
        />
      )}

      {selectedCaseId && (
        <InvestigationModal
          caseId={selectedCaseId}
          onClose={() => setSelectedCaseId(null)}
          onUpdated={loadDashboard}
        />
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Simulator from './pages/Simulator';
import Investigations from './pages/Investigations';
import ModelInsights from './pages/ModelInsights';
import TransactionModal from './components/TransactionModal';
import InvestigationModal from './components/InvestigationModal';
import { api } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [selectedCaseId, setSelectedCaseId] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsRefreshing(true);
      const res = await api.getDashboard();
      setDashboardData(res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoadingDashboard(false);
      setIsRefreshing(false);
    }
  };

  const handleOpenTransaction = async (txn) => {
    try {
      // Fetch full details if needed
      const full = await api.getTransactionById(txn.id);
      setSelectedTransaction(full);
    } catch (e) {
      setSelectedTransaction(txn);
    }
  };

  const handleOpenCase = (caseId) => {
    setSelectedCaseId(caseId);
    setSelectedTransaction(null); // Close txn modal if open
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        <Navbar
          activeTab={activeTab}
          onRefresh={loadDashboard}
          isRefreshing={isRefreshing}
        />

        <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-gray-950 via-gray-900/40 to-gray-950">
          <div className="max-w-7xl mx-auto pb-12">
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
              <Simulator onTransactionCreated={loadDashboard} />
            )}

            {activeTab === 'investigations' && (
              <Investigations onSelectCase={handleOpenCase} />
            )}

            {activeTab === 'model-insights' && (
              <ModelInsights />
            )}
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

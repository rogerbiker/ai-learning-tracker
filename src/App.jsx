import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import RecordForm from './components/RecordForm';
import MonthlyReview from './components/MonthlyReview';
import QuarterlyReview from './components/QuarterlyReview';
import { useLearningData } from './hooks/useLearningData';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const { records, addRecord, deleteRecord, updateRecord } = useLearningData();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard records={records} />;
      case 'record':
        return <RecordForm addRecord={addRecord} onSuccess={() => setCurrentView('dashboard')} />;
      case 'monthly':
        return <MonthlyReview records={records} />;
      case 'quarterly':
        return <QuarterlyReview records={records} />;
      default:
        return <Dashboard records={records} />;
    }
  };

  return (
    <div className="layout">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="main-content">
        {renderView()}
      </main>
    </div>
  );
}

export default App;

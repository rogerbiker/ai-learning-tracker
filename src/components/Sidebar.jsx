import { LayoutDashboard, PlusCircle, Calendar, LineChart } from 'lucide-react';

export default function Sidebar({ currentView, setCurrentView }) {
  const navItems = [
    { id: 'dashboard', label: '首頁儀表板', icon: LayoutDashboard },
    { id: 'record', label: '新增單筆紀錄', icon: PlusCircle },
    { id: 'monthly', label: '每月盤點', icon: Calendar },
    { id: 'quarterly', label: '每季回顧', icon: LineChart }
  ];

  return (
    <aside className="sidebar">
      <h2>AI Tracker</h2>
      <nav>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`nav-link ${currentView === item.id ? 'active' : ''}`}
              onClick={() => setCurrentView(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

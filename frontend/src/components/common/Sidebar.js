import React from 'react';
import { Home, Users, Briefcase, Clock, FileText, Calendar, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isOpen, activeTab, setActiveTab }) => {
  const { user } = useAuth();

  const menuItems = {
    admin: [
      { id: 'dashboard', icon: Home, label: 'Dashboard' },
      { id: 'users', icon: Users, label: 'Users' },
      { id: 'projects', icon: Briefcase, label: 'Projects' },
      { id: 'attendance', icon: Clock, label: 'Attendance' },
      { id: 'timesheets', icon: FileText, label: 'Timesheets' },
      { id: 'leaves', icon: Calendar, label: 'Leaves' },
      { id: 'tasks', icon: CheckCircle, label: 'Tasks' }
    ],
    team_lead: [
      { id: 'dashboard', icon: Home, label: 'Dashboard' },
      { id: 'projects', icon: Briefcase, label: 'My Projects' },
      { id: 'tasks', icon: CheckCircle, label: 'Tasks' },
      { id: 'attendance', icon: Clock, label: 'Team Attendance' },
      { id: 'timesheets', icon: FileText, label: 'My Timesheet' },
      { id: 'leaves', icon: Calendar, label: 'Leave Requests' }
    ],
    employee: [
      { id: 'dashboard', icon: Home, label: 'Dashboard' },
      { id: 'attendance', icon: Clock, label: 'My Attendance' },
      { id: 'timesheets', icon: FileText, label: 'Timesheets' },
      { id: 'leaves', icon: Calendar, label: 'Leaves' },
      { id: 'tasks', icon: CheckCircle, label: 'My Tasks' }
    ]
  };

  const items = menuItems[user?.role] || [];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <nav className="sidebar-nav">
        {items.map(item => (
          <button
            key={item.id}
            className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
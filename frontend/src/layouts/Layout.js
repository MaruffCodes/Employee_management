import React, { useState } from 'react';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Dashboard from '../components/features/Dashboard';
import UsersManagement from '../components/features/UsersManagement';
import ProjectsManagement from '../components/features/ProjectsManagement';
import AttendanceManagement from '../components/features/AttendanceManagement';
import TimesheetManagement from '../components/features/TimesheetManagement';
import LeaveManagement from '../components/features/LeaveManagement';
import TasksManagement from '../components/features/TasksManagement';

const Layout = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'users': return <UsersManagement />;
      case 'projects': return <ProjectsManagement />;
      case 'attendance': return <AttendanceManagement />;
      case 'timesheets': return <TimesheetManagement />;
      case 'leaves': return <LeaveManagement />;
      case 'tasks': return <TasksManagement />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Header onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} isSidebarOpen={isSidebarOpen} />
      <div className="main-layout">
        <Sidebar isOpen={isSidebarOpen} activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Layout;
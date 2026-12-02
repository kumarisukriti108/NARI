import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';
import { SafetyConfirmationModal } from './components/common/SafetyConfirmationModal';
import { SOSModal } from './components/common/SOSModal';
import { StealthCalculator } from './components/common/StealthCalculator';
import { LandingPage } from './components/common/LandingPage';
import { AuthModal } from './components/common/AuthModal';
import { LoginPage } from './components/common/LoginPage';
import { UserProfileModal } from './components/common/UserProfileModal';

// Modules
import { DashboardModule } from './components/modules/Dashboard/DashboardModule';
import { SafeStepModule } from './components/modules/SafeStep/SafeStepModule';
import { NariShieldModule } from './components/modules/NariShield/NariShieldModule';
import { AIRiskEngineModule } from './components/modules/AIRiskEngine/AIRiskEngineModule';
import { SheVaultModule } from './components/modules/SheVault/SheVaultModule';
import { CyberThreatModule } from './components/modules/CyberThreat/CyberThreatModule';
import { HealthcareAIModule } from './components/modules/HealthcareAI/HealthcareAIModule';
import { ResponseEngineModule } from './components/modules/ResponseEngine/ResponseEngineModule';
import { GuardianDashboardModule } from './components/modules/GuardianDashboard/GuardianDashboardModule';
import { SOSSystemModule } from './components/modules/SOSSystem/SOSSystemModule';
import { SettingsModule } from './components/modules/Settings/SettingsModule';

const MainLayout: React.FC = () => {
  const { activeModule, currentView, isLoggedIn } = useApp();

  if (currentView === 'landing') {
    return (
      <>
        <LandingPage />
        <AuthModal />
        <UserProfileModal />
        <SafetyConfirmationModal />
        <SOSModal />
        <StealthCalculator />
      </>
    );
  }

  if (currentView === 'login' || !isLoggedIn) {
    return (
      <>
        <LoginPage />
        <SafetyConfirmationModal />
        <SOSModal />
        <StealthCalculator />
      </>
    );
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'safestep':
        return <SafeStepModule />;
      case 'narishield':
        return <NariShieldModule />;
      case 'riskengine':
        return <AIRiskEngineModule />;
      case 'shevault':
        return <SheVaultModule />;
      case 'cyberthreat':
        return <CyberThreatModule />;
      case 'healthcare':
        return <HealthcareAIModule />;
      case 'response':
        return <ResponseEngineModule />;
      case 'guardian':
        return <GuardianDashboardModule />;
      case 'sos':
        return <SOSSystemModule />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4FD] text-[#2D1052] flex font-sans selection:bg-purple-200 selection:text-purple-900 relative">
      {/* Desktop Left Sidebar */}
      <Sidebar />

      {/* Main Right Area: Top Navbar + Page Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Navbar />

        <main className={`flex-1 w-full mx-auto min-h-0 ${
          activeModule === 'dashboard' 
            ? 'p-2 sm:p-3 xl:p-3.5 max-w-[1550px] overflow-y-auto custom-scrollbar flex flex-col justify-between' 
            : 'p-3.5 sm:p-6 lg:p-7 max-w-7xl overflow-y-auto'
        }`}>
          {renderModule()}
        </main>
      </div>

      {/* Mobile Bottom Dock Navigation */}
      <BottomNav />

      {/* Global Modals & Stealth Controls */}
      <AuthModal />
      <UserProfileModal />
      <SafetyConfirmationModal />
      <SOSModal />
      <StealthCalculator />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;

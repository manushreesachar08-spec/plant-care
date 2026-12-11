import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Diagnose } from './pages/Diagnose';
import { History } from './pages/History';
import { CareGuide } from './pages/CareGuide';

export const App = () => {
  return (
    <LanguageProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/diagnose" element={<Diagnose />} />
            <Route path="/diagnose/:id" element={<Diagnose />} />
            <Route path="/history" element={<History />} />
            <Route path="/care-guide" element={<CareGuide />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </LanguageProvider>
  );
};

export default App;

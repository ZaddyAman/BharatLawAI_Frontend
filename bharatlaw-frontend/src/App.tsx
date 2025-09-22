import React, { useEffect } from 'react';
import { initAccessibility } from './utils/accessibility';

// Core components loaded immediately (critical for initial render)
import Layout from './components/Layout';
import OfflineIndicator from './components/OfflineIndicator';
import AppRoutes from './routes/AppRoutes';

function App() {
  useEffect(() => {
    // Initialize accessibility features
    initAccessibility();
  }, []);

  return (
    <Layout>
      <AppRoutes />
      <OfflineIndicator />
    </Layout>
  );
}

export default App;

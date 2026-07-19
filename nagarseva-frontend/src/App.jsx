import { useState, useContext } from 'react';
import { AppContext, AppProvider } from './context/AppContext';
import LocationSearch from './components/LocationSearch';
import NeighborhoodFeed from './components/NeighborhoodFeed';
import ReportForm from './components/ReportForm';
import ReportDetail from './components/ReportDetail';
import Heatmap from './components/Heatmap';
import './index.css';

function AppContent() {
  const { selectedLocality } = useContext(AppContext);
  const [view, setView] = useState('picker');
  const [selectedClusterId, setSelectedClusterId] = useState(null);
  const [reportCreationInfo, setReportCreationInfo] = useState(null);

  const handleSelectLocality = () => {
    setView('form');
  };

  const handleCreateReport = () => {
    setView('form');
  };

  const handleBackToFeed = () => {
    setView('feed');
  };

  const handleReportCreated = (result) => {
    if (result.matched) {
      setSelectedClusterId(result.cluster_id);
    } else {
      setSelectedClusterId(result.cluster?.id || result.id);
    }
    setReportCreationInfo(result);
    setView('detail');
  };

  const handleClusterClick = (clusterId) => {
    setSelectedClusterId(clusterId);
    setView('detail');
  };

  const handleViewHeatmap = () => {
    setView('heatmap');
  };

  const handleBackFromHeatmap = () => {
    setView('feed');
  };

  return (
    <div className="app-container">
      {view === 'picker' && <LocationSearch onSelectLocation={handleSelectLocality} />}
      {view === 'feed' && <NeighborhoodFeed onCreateReport={handleCreateReport} onClusterClick={handleClusterClick} onViewHeatmap={handleViewHeatmap} />}
      {view === 'form' && <ReportForm onBack={handleBackToFeed} onSuccess={handleReportCreated} />}
      {view === 'detail' && <ReportDetail clusterId={selectedClusterId} reportCreationInfo={reportCreationInfo} onBack={handleBackToFeed} />}
      {view === 'heatmap' && <Heatmap onBack={handleBackFromHeatmap} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

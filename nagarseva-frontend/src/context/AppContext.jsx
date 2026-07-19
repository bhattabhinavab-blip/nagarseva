import React, { createContext, useState } from 'react';

export const AppContext = createContext();

export function AppProvider({ children }) {
  const [selectedLocality, setSelectedLocality] = useState(null);
  const [selectedLocalityName, setSelectedLocalityName] = useState(null);
  const [selectedLatitude, setSelectedLatitude] = useState(null);
  const [selectedLongitude, setSelectedLongitude] = useState(null);

  return (
    <AppContext.Provider value={{ 
      selectedLocality, 
      setSelectedLocality, 
      selectedLocalityName, 
      setSelectedLocalityName,
      selectedLatitude,
      setSelectedLatitude,
      selectedLongitude,
      setSelectedLongitude
    }}>
      {children}
    </AppContext.Provider>
  );
}

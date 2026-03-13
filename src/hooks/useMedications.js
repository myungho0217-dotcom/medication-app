import { useState, useEffect } from 'react';

const STORAGE_KEYS = {
  MEDICATIONS: 'med-app_medications',
  HISTORY: 'med-app_history',
};

export function useMedications() {
  const [medications, setMedications] = useState([]);
  const [history, setHistory] = useState([]);

  // Load data on mount
  useEffect(() => {
    const savedMeds = localStorage.getItem(STORAGE_KEYS.MEDICATIONS);
    const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);

    if (savedMeds) {
      setMedications(JSON.parse(savedMeds));
    }
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save data on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }, [history]);

  const addMedication = (med) => {
    setMedications(prev => [...prev, med]);
  };

  const removeMedication = (id) => {
    setMedications(prev => prev.filter(med => med.id !== id));
  };

  const recordDose = (medId, time, status) => {
    // status: 'TAKEN' | 'SKIPPED'
    const newRecord = {
      id: crypto.randomUUID(),
      medicationId: medId,
      scheduledTime: time,
      actualTime: new Date().toISOString(),
      status: status
    };
    
    setHistory(prev => [...prev, newRecord]);
  };

  return {
    medications,
    history,
    addMedication,
    removeMedication,
    recordDose
  };
}

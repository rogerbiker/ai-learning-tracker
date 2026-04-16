import { useState, useEffect } from 'react';
import { SEED_DATA } from '../constants/seedData';

const STORAGE_KEY = 'roger_ai_learning_records';

export function useLearningData() {
  const [records, setRecords] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load on mount, seed if empty
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0) {
          setRecords(parsed);
        } else {
          setRecords(SEED_DATA);
        }
      } else {
        // First time: load seed data
        setRecords(SEED_DATA);
      }
    } catch (e) {
      console.error('Error loading data from local storage', e);
      setRecords(SEED_DATA);
    }
    setIsLoaded(true);
  }, []);

  // Save on change — only after initial load to avoid overwriting with []
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }
  }, [records, isLoaded]);

  const addRecord = (record) => {
    const newRecord = {
      ...record,
      id: crypto.randomUUID(),
      dateCreated: new Date().toISOString(),
    };
    setRecords((prev) => [newRecord, ...prev]);
  };

  const deleteRecord = (id) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRecord = (id, updatedData) => {
    setRecords((prev) => 
      prev.map(r => r.id === id ? { ...r, ...updatedData } : r)
    );
  };

  return {
    records,
    addRecord,
    deleteRecord,
    updateRecord
  };
}

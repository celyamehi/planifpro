import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { dbService } from '../services/supabase';

const BusinessContext = createContext({});

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};

export const BusinessProvider = ({ children }) => {
  const { user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isDemo = typeof window !== 'undefined' && window.localStorage.getItem('demo') === '1';
    if (user || isDemo) {
      loadBusiness();
    } else {
      setBusiness(null);
      setLoading(false);
    }
  }, [user]);

  const loadBusiness = async () => {
    try {
      setLoading(true);
      const { data, error } = await dbService.getCurrentBusiness();
      
      if (error) {
        console.error('Error loading business:', error);
        setBusiness(null);
      } else {
        setBusiness(data);
      }
    } catch (error) {
      console.error('Error loading business:', error);
      setBusiness(null);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    business,
    businessId: business?.id,
    loading,
    reloadBusiness: loadBusiness,
  };

  return (
    <BusinessContext.Provider value={value}>
      {children}
    </BusinessContext.Provider>
  );
};

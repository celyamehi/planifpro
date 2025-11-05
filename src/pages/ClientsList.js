import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Home, Calendar, Users, List, Settings } from 'lucide-react';
import { dbService } from '../services/supabase';

const ClientsList = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const { data, error } = await dbService.getClients();
      if (!error && data) {
        setClients(data);
      }
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = searchTerm 
    ? clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone.includes(searchTerm)
      )
    : clients;

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const getRandomColor = (id) => {
    const colors = [
      'bg-pink-100 text-pink-800',
      'bg-purple-100 text-purple-800',
      'bg-indigo-100 text-indigo-800',
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-yellow-100 text-yellow-800',
      'bg-orange-100 text-orange-800',
    ];
    
    // Ensure id is a string, then use it to deterministically select a color
    const idStr = String(id);
    const index = parseInt(idStr.replace(/[^0-9]/g, '').slice(0, 4)) % colors.length;
    return colors[index] || colors[0];
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('clients.title')}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Gérez vos clients et leur historique
            </p>
          </div>
          <button 
            onClick={() => navigate('/clients/new')}
            className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center shadow-lg hover:bg-primary-600 transition-all hover:scale-110"
          >
            <Plus className="h-6 w-6 text-white" />
          </button>
        </div>
        
        {/* Search */}
        <div className="mt-6 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('clients.search')}
            className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-xl text-darkText focus:outline-none"
          />
        </div>
      </div>

      {/* Client List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-xl p-6">
            <Users className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-500">{t('common.noData')}</p>
          </div>
        ) : (
          filteredClients.map(client => (
            <div
              key={client.id}
              onClick={() => navigate(`/clients/${client.id}`)}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 flex items-center shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${getRandomColor(client.id)}`}>
                {client.avatar ? (
                  <img src={client.avatar} alt={client.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-lg font-medium">{getInitials(client.name)}</span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-darkText">{client.name}</h3>
                <p className="text-sm text-lightText">{client.phone}</p>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default ClientsList;

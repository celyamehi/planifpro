import React, { useState, useEffect } from 'react';
import { Phone, CheckCircle, Clock, Calendar, User, AlertCircle, Edit2, X } from 'lucide-react';
import { dbService } from '../services/supabase';
import Card from '../components/UI/Card';
import Modal from '../components/UI/Modal';

const CallList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editForm, setEditForm] = useState({
    date: '',
    time: '',
    notes: ''
  });
  
  // Filtres
  const [filterStatus, setFilterStatus] = useState('all'); // all, pending, confirmed
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterTimeSlot, setFilterTimeSlot] = useState('all'); // all, morning, afternoon, evening
  const [filterSpecificHour, setFilterSpecificHour] = useState('all'); // all, 08-09, 09-10, etc.
  const [searchTerm, setSearchTerm] = useState('');
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchTomorrowAppointments();
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data, error } = await dbService.getEmployees();
      
      if (error) throw error;
      setEmployees(data || []);
    } catch (err) {
      console.error('Erreur lors du chargement des employés:', err);
    }
  };

  const fetchTomorrowAppointments = async () => {
    try {
      setLoading(true);
      
      // Calculer la date de demain
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      console.log('🔍 Date de demain recherchée:', tomorrowStr);

      // Récupérer les rendez-vous de demain avec send_reminder = true
      const { data, error } = await dbService.getAppointments({ date: tomorrowStr });

      if (error) throw error;

      // Filtrer localement pour send_reminder=true et statuts
      const filtered = (data || []).filter(apt => 
        apt.send_reminder && ['pending', 'confirmed'].includes(apt.status)
      );

      console.log('📋 Rendez-vous trouvés:', filtered);
      console.log('📊 Nombre de rendez-vous:', filtered.length);

      setAppointments(filtered);
    } catch (err) {
      console.error('❌ Erreur lors du chargement des rendez-vous:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const markAsCalled = async (appointmentId) => {
    try {
      // Mettre à jour le statut à 'confirmed' et reminder_sent à true
      const { error } = await dbService.updateAppointment(appointmentId, { 
        status: 'confirmed',
        reminder_sent: true 
      });

      if (error) throw error;

      // Mettre à jour le rendez-vous dans la liste (sans le retirer)
      setAppointments(prev => prev.map(apt => 
        apt.id === appointmentId 
          ? { ...apt, status: 'confirmed', reminder_sent: true }
          : apt
      ));
      
      // Message de confirmation
      console.log('✅ Rendez-vous confirmé avec succès');
    } catch (err) {
      console.error('❌ Erreur lors de la mise à jour:', err);
      alert('Erreur lors de la confirmation du rendez-vous');
    }
  };

  const handleEditClick = (appointment) => {
    setEditingAppointment(appointment);
    setEditForm({
      date: appointment.date,
      time: appointment.time,
      notes: appointment.notes || ''
    });
  };

  const handleEditSave = async () => {
    try {
      const { error } = await dbService.updateAppointment(editingAppointment.id, {
        date: editForm.date,
        time: editForm.time,
        notes: editForm.notes
      });

      if (error) throw error;

      // Mettre à jour localement
      setAppointments(prev => prev.map(apt =>
        apt.id === editingAppointment.id
          ? { ...apt, ...editForm }
          : apt
      ));

      setEditingAppointment(null);
      console.log('✅ Rendez-vous modifié avec succès');
    } catch (err) {
      console.error('❌ Erreur lors de la mise à jour:', err);
      alert('Erreur lors de la modification du rendez-vous');
    }
  };

  const formatTime = (time) => {
    return time.substring(0, 5); // HH:MM
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  };

  // Filtrer les rendez-vous
  const filteredAppointments = appointments.filter(apt => {
    // Filtre par statut
    if (filterStatus !== 'all' && apt.status !== filterStatus) {
      return false;
    }
    
    // Filtre par employé
    if (filterEmployee !== 'all' && apt.employee_id !== filterEmployee) {
      return false;
    }
    
    // Filtre par plage horaire
    if (filterTimeSlot !== 'all') {
      const hour = parseInt(apt.time.split(':')[0]);
      if (filterTimeSlot === 'morning' && (hour < 8 || hour >= 12)) {
        return false;
      }
      if (filterTimeSlot === 'afternoon' && (hour < 12 || hour >= 18)) {
        return false;
      }
      if (filterTimeSlot === 'evening' && (hour < 18 || hour >= 22)) {
        return false;
      }
    }
    
    // Filtre par créneau horaire précis
    if (filterSpecificHour !== 'all') {
      const hour = parseInt(apt.time.split(':')[0]);
      const [startHour, endHour] = filterSpecificHour.split('-').map(h => parseInt(h));
      if (hour < startHour || hour >= endHour) {
        return false;
      }
    }
    
    // Recherche par nom de client ou téléphone
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchName = apt.clients?.name?.toLowerCase().includes(searchLower);
      const matchPhone = apt.phone?.includes(searchTerm);
      if (!matchName && !matchPhone) {
        return false;
      }
    }
    
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
          <p className="text-red-800 dark:text-red-200">Erreur : {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            📞 Appels à faire
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Rendez-vous de demain nécessitant une confirmation
          </p>
        </div>
        <button
          onClick={fetchTomorrowAppointments}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          Actualiser
        </button>
      </div>

      {/* Filtres */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Recherche */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              🔍 Rechercher
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nom ou téléphone..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Filtre par statut */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              📊 Statut
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="pending">En attente uniquement</option>
              <option value="confirmed">Confirmés uniquement</option>
            </select>
          </div>

          {/* Filtre par employé */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              👤 Employé
            </label>
            <select
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Tous les employés</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>

          {/* Filtre par heure */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              ⏰ Plage horaire
            </label>
            <select
              value={filterTimeSlot}
              onChange={(e) => setFilterTimeSlot(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Toute la journée</option>
              <option value="morning">🌅 Matin (8h-12h)</option>
              <option value="afternoon">☀️ Après-midi (12h-18h)</option>
              <option value="evening">🌙 Soir (18h-22h)</option>
            </select>
          </div>

          {/* Filtre par créneau précis */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              🕐 Créneau précis
            </label>
            <select
              value={filterSpecificHour}
              onChange={(e) => setFilterSpecificHour(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Tous les créneaux</option>
              <option value="8-9">08h-09h</option>
              <option value="9-10">09h-10h</option>
              <option value="10-11">10h-11h</option>
              <option value="11-12">11h-12h</option>
              <option value="12-13">12h-13h</option>
              <option value="13-14">13h-14h</option>
              <option value="14-15">14h-15h</option>
              <option value="15-16">15h-16h</option>
              <option value="16-17">16h-17h</option>
              <option value="17-18">17h-18h</option>
              <option value="18-19">18h-19h</option>
              <option value="19-20">19h-20h</option>
              <option value="20-21">20h-21h</option>
              <option value="21-22">21h-22h</option>
            </select>
          </div>
        </div>

        {/* Indicateur de filtres actifs */}
        {(filterStatus !== 'all' || filterEmployee !== 'all' || filterTimeSlot !== 'all' || filterSpecificHour !== 'all' || searchTerm) && (
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-600 dark:text-gray-400">Filtres actifs :</span>
            {filterStatus !== 'all' && (
              <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded text-sm">
                {filterStatus === 'pending' ? 'En attente' : 'Confirmés'}
              </span>
            )}
            {filterEmployee !== 'all' && (
              <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded text-sm">
                {employees.find(e => e.id === filterEmployee)?.name}
              </span>
            )}
            {filterTimeSlot !== 'all' && (
              <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded text-sm">
                {filterTimeSlot === 'morning' ? '🌅 Matin' : filterTimeSlot === 'afternoon' ? '☀️ Après-midi' : '🌙 Soir'}
              </span>
            )}
            {filterSpecificHour !== 'all' && (
              <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded text-sm">
                🕐 {filterSpecificHour.split('-').map(h => h.padStart(2, '0')).join('h-')}h
              </span>
            )}
            {searchTerm && (
              <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded text-sm">
                "{searchTerm}"
              </span>
            )}
            <button
              onClick={() => {
                setFilterStatus('all');
                setFilterEmployee('all');
                setFilterTimeSlot('all');
                setFilterSpecificHour('all');
                setSearchTerm('');
              }}
              className="text-sm text-red-600 dark:text-red-400 hover:underline"
            >
              Réinitialiser
            </button>
          </div>
        )}
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total {(filterStatus !== 'all' || filterEmployee !== 'all' || filterTimeSlot !== 'all' || filterSpecificHour !== 'all' || searchTerm) && '(filtré)'}</p>
              <p className="text-3xl font-bold mt-1">{filteredAppointments.length}</p>
            </div>
            <Phone className="h-12 w-12 text-blue-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Confirmés</p>
              <p className="text-3xl font-bold mt-1">
                {filteredAppointments.filter(a => a.status === 'confirmed').length}
              </p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">En attente</p>
              <p className="text-3xl font-bold mt-1">
                {filteredAppointments.filter(a => a.status === 'pending').length}
              </p>
            </div>
            <Clock className="h-12 w-12 text-orange-200" />
          </div>
        </Card>
      </div>

      {/* Liste des appels */}
      {appointments.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Aucun appel à faire
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Tous les clients ont été contactés ou il n'y a pas de rendez-vous demain.
            </p>
          </div>
        </Card>
      ) : filteredAppointments.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <AlertCircle className="h-16 w-16 text-orange-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Aucun résultat
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Aucun rendez-vous ne correspond aux filtres sélectionnés.
            </p>
            <button
              onClick={() => {
                setFilterStatus('all');
                setFilterEmployee('all');
                setFilterTimeSlot('all');
                setFilterSpecificHour('all');
                setSearchTerm('');
              }}
              className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              Réinitialiser les filtres
            </button>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Téléphone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date & Heure
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Employé
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {appointment.clients?.name || 'Client inconnu'}
                          </div>
                          {appointment.clients?.email && (
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {appointment.clients.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <a
                        href={`tel:${appointment.phone}`}
                        className="flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        {appointment.phone}
                      </a>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900 dark:text-white">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <div className="font-medium">{formatDate(appointment.date)}</div>
                          <div className="text-gray-500 dark:text-gray-400">
                            {formatTime(appointment.time)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {appointment.service}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {appointment.duration} min
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {appointment.employees?.name || 'Non assigné'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        appointment.status === 'confirmed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {appointment.status === 'confirmed' ? 'Confirmé' : 'En attente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditClick(appointment)}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-sm leading-4 font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                        >
                          <Edit2 className="h-4 w-4 mr-1" />
                          Modifier
                        </button>
                        <button
                          onClick={() => markAsCalled(appointment.id)}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Confirmer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Instructions */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200">
              Instructions
            </h3>
            <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
              <ul className="list-disc list-inside space-y-1">
                <li>Cliquez sur le numéro de téléphone pour appeler directement</li>
                <li>Utilisez le bouton "Modifier" pour changer la date, l'heure ou ajouter des notes</li>
                <li>Une fois l'appel effectué et le rendez-vous confirmé, cliquez sur "Confirmer"</li>
                <li>Le statut passera de "En attente" (jaune) à "Confirmé" (vert)</li>
                <li>Le rendez-vous reste visible dans la liste pour suivi</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>

      {/* Modal de modification */}
      {editingAppointment && (
        <Modal
          isOpen={!!editingAppointment}
          onClose={() => setEditingAppointment(null)}
          title="Modifier le rendez-vous"
        >
          <div className="space-y-4">
            {/* Client info (non modifiable) */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Client</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {editingAppointment.clients?.name}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {editingAppointment.phone}
              </p>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date
              </label>
              <input
                type="date"
                value={editForm.date}
                onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Heure */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Heure
              </label>
              <input
                type="time"
                value={editForm.time}
                onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes
              </label>
              <textarea
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                rows={3}
                placeholder="Ajouter des notes..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Boutons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setEditingAppointment(null)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleEditSave}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CallList;

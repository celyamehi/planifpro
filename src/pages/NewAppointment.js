import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, Check, Plus } from 'lucide-react';
import Button from '../components/UI/Button';
import { dbService } from '../services/supabase';
import { useBusiness } from '../contexts/BusinessContext';

const NewAppointment = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { businessId } = useBusiness();
  const [step, setStep] = useState(1);
  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [services, setServices] = useState([]);
  
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (businessId) {
      loadClients();
      loadEmployees();
      loadServices();
    }
  }, [businessId]);

  const loadClients = async () => {
    try {
      const { data } = await dbService.getClients();
      if (data) {
        setClients(data);
      }
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const loadEmployees = async () => {
    try {
      const { data } = await dbService.getEmployees();
      if (data) {
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadServices = async () => {
    try {
      if (!businessId) {
        console.log('No business ID available');
        return;
      }
      
      const { data } = await dbService.getServices(businessId);
      if (data && data.length > 0) {
        setServices(data);
      } else {
        // Services par défaut si aucun service n'est configuré
        setServices([
          { id: 1, name: 'Service standard', duration: 60 },
        ]);
      }
    } catch (error) {
      console.error('Error loading services:', error);
      // Services par défaut en cas d'erreur
      setServices([
        { id: 1, name: 'Service standard', duration: 60 },
      ]);
    }
  };

  // Filtrer les employés selon le service sélectionné
  const filteredEmployees = React.useMemo(() => {
    if (!selectedService) return employees;
    return employees.filter(emp => 
      emp.services && Array.isArray(emp.services) && emp.services.includes(selectedService.id)
    );
  }, [employees, selectedService]);

  const filteredClients = searchTerm 
    ? clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone.includes(searchTerm)
      )
    : clients;

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigate(-1);
    }
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  // Réinitialiser l’employé si le service change et que l’employé actuel n’est plus éligible
  useEffect(() => {
    if (selectedProfessional && selectedService) {
      const isEligible = selectedProfessional.services && 
        Array.isArray(selectedProfessional.services) && 
        selectedProfessional.services.includes(selectedService.id);
      if (!isEligible) {
        setSelectedProfessional(null);
      }
    }
  }, [selectedService, selectedProfessional]);

  const handleConfirm = async () => {
    try {
      // Format date correctly without timezone issues
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      console.log('Creating appointment with data:', {
        client_id: selectedClient.id,
        service: selectedService.name,
        date: formattedDate,
        time: selectedTime,
        employee_id: selectedProfessional?.id,
        status: 'pending',
        duration: 60,
        phone: selectedClient.phone,
        send_reminder: true,
      });

      // Create appointment in database
      const { data, error } = await dbService.createAppointment({
        business_id: businessId,
        client_id: selectedClient.id,
        service: selectedService.name,
        date: formattedDate,
        time: selectedTime,
        employee_id: selectedProfessional?.id,
        status: 'pending',
        duration: selectedService.duration || 60,
        phone: selectedClient.phone,
        send_reminder: true,
      });
      
      if (error) {
        console.error('Error creating appointment:', error);
        alert('Erreur lors de la création du rendez-vous: ' + error.message);
        return;
      }

      console.log('Appointment created successfully:', data);
      alert('Rendez-vous créé avec succès!');
      
      // Navigate to planning page
      navigate('/planning');
    } catch (error) {
      console.error('Error creating appointment:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      for (let minute of [0, 30]) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const ampm = hour < 12 ? 'AM' : 'PM';
        const hour12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        const displayTime = `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
        
        slots.push({ time, displayTime });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const renderCalendar = () => {
    const daysInMonth = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0
    ).getDate();
    
    const firstDayOfMonth = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    ).getDay();
    
    const days = [];
    const today = new Date();
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-10"></div>);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
      const isToday = date.toDateString() === today.toDateString();
      const isSelected = date.toDateString() === selectedDate.toDateString();
      
      days.push(
        <button
          key={day}
          onClick={() => setSelectedDate(date)}
          className={`h-10 w-10 rounded-full flex items-center justify-center text-sm ${
            isSelected
              ? 'bg-primary-400 text-white'
              : isToday
              ? 'bg-primary-100 text-primary-700'
              : 'hover:bg-gray-100'
          }`}
        >
          {day}
        </button>
      );
    }
    
    return days;
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-darkText">
              {t('appointment.selectClient')}
            </h2>
            
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('clients.search')}
                className="w-full px-10 py-3 bg-gray-100 rounded-xl text-darkText focus:outline-none"
              />
              <span className="absolute left-3 top-3 text-gray-400">🔍</span>
            </div>
            
            {/* Client List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredClients.map(client => (
                <div
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className={`flex items-center p-3 rounded-xl cursor-pointer ${
                    selectedClient?.id === client.id
                      ? 'bg-lavender'
                      : 'bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                    {client.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-darkText">{client.name}</p>
                    <p className="text-sm text-lightText">{client.phone}</p>
                  </div>
                  {selectedClient?.id === client.id && (
                    <div className="w-6 h-6 bg-primary-400 rounded-full flex items-center justify-center">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              ))}
              
              {/* Add New Client */}
              <div
                onClick={() => navigate('/clients/new')}
                className="flex items-center p-3 rounded-xl cursor-pointer bg-white hover:bg-gray-50 border border-dashed border-gray-300"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  <Plus className="h-6 w-6 text-primary-500" />
                </div>
                <p className="font-medium text-primary-500">
                  {t('clients.addClient')}
                </p>
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-darkText">
              {t('appointment.selectService')}
            </h2>
            
            <div className="space-y-3">
              {services.map(service => (
                <div
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`flex items-center justify-between p-4 rounded-xl cursor-pointer ${
                    selectedService?.id === service.id
                      ? 'bg-lavender'
                      : 'bg-white hover:bg-gray-50'
                  }`}
                >
                  <p className="font-medium text-darkText">{service.name}</p>
                  {selectedService?.id === service.id && (
                    <div className="w-6 h-6 bg-primary-400 rounded-full flex items-center justify-center">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-darkText">
              {t('appointment.selectDate')}
            </h2>
            
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              
              <h3 className="text-lg font-medium">
                {selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h3>
              
              <button
                onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            
            {/* Calendar */}
            <div className="bg-gray-50 rounded-xl p-4">
              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                  <div key={i} className="h-10 flex items-center justify-center text-sm font-medium text-gray-500">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Calendar Days */}
              <div className="grid grid-cols-7 gap-1">
                {renderCalendar()}
              </div>
            </div>
            
            {/* Time Selection */}
            <div>
              <h3 className="text-lg font-medium mb-3">
                {t('appointment.selectTime')}
              </h3>
              
              <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto">
                {timeSlots.map((slot, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedTime(slot.time)}
                    className={`py-3 px-2 rounded-xl text-center ${
                      selectedTime === slot.time
                        ? 'bg-primary-400 text-white'
                        : 'bg-gray-100 text-darkText hover:bg-gray-200'
                    }`}
                  >
                    {slot.displayTime}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-darkText">
              {t('appointment.selectProfessional')}
            </h2>
            
            {filteredEmployees.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-xl p-6">
                <p className="text-gray-500">
                  {selectedService
                    ? "Aucun employé habilité pour ce service. Veuillez vérifier la configuration des employés."
                    : "Aucun employé disponible. Veuillez ajouter des employés dans les paramètres."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEmployees.map(employee => (
                  <div
                    key={employee.id}
                    onClick={() => setSelectedProfessional(employee)}
                    className={`flex items-center p-4 rounded-xl cursor-pointer ${
                      selectedProfessional?.id === employee.id
                        ? 'bg-lavender'
                        : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-lg font-semibold text-primary-600">
                        {employee.name.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-darkText">{employee.name}</p>
                      <p className="text-sm text-lightText">{employee.email}</p>
                    </div>
                    {selectedProfessional?.id === employee.id && (
                      <div className="w-6 h-6 bg-primary-400 rounded-full flex items-center justify-center">
                        <Check className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  const isNextDisabled = () => {
    switch (step) {
      case 1: return !selectedClient;
      case 2: return !selectedService;
      case 3: return !selectedTime;
      case 4: return !selectedProfessional;
      default: return false;
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {t('appointment.new')}
          </h1>
          <button onClick={handleBack} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <X className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          Étape {step} sur 4
        </p>
      </div>

      {/* Content */}
      <div className="mb-24">
        {renderStepContent()}
      </div>

      {/* Footer */}
      <div className="fixed bottom-0 left-64 right-0 p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg">
        {step === 4 ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleConfirm}
            disabled={isNextDisabled()}
          >
            {t('appointment.confirm')}
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleNext}
            disabled={isNextDisabled()}
          >
            {t('common.next')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default NewAppointment;

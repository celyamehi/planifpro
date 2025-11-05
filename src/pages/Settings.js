import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { useBusiness } from '../contexts/BusinessContext';
import { 
  Globe, 
  Users, 
  Database, 
  CreditCard, 
  Sun, 
  Moon,
  ChevronDown,
  ChevronUp,
  Plus,
  Edit,
  Trash2,
  Settings as SettingsIcon,
  ArrowRight,
  Clock
} from 'lucide-react';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import EmployeeForm from '../components/Forms/EmployeeForm';
import { dbService } from '../services/supabase';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { businessId } = useBusiness();
  const navigate = useNavigate();
  const [expandedSection, setExpandedSection] = useState('workingHours');
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [settings, setSettings] = useState({
    backupMode: 'cloud',
  });
  const [workingHours, setWorkingHours] = useState({
    monday:   { enabled: true,  start: '09:00', end: '18:00' },
    tuesday:  { enabled: true,  start: '09:00', end: '18:00' },
    wednesday:{ enabled: true,  start: '09:00', end: '18:00' },
    thursday: { enabled: true,  start: '09:00', end: '18:00' },
    friday:   { enabled: true,  start: '09:00', end: '18:00' },
    saturday: { enabled: false, start: '09:00', end: '13:00' },
    sunday:   { enabled: false, start: '09:00', end: '13:00' },
  });

  useEffect(() => {
    loadEmployees();
    loadSettings();
    loadWorkingHours();
  }, []);

  const loadEmployees = async () => {
    try {
      const { data, error } = await dbService.getEmployees();
      if (!error && data) {
        setEmployees(data);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const loadSettings = () => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const loadWorkingHours = () => {
    const saved = localStorage.getItem('workingHours');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setWorkingHours({ ...workingHours, ...parsed });
      } catch {}
    }
  };

  const saveSettings = (newSettings) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('appSettings', JSON.stringify(updated));
  };

  const saveWorkingHours = (next) => {
    const updated = next || workingHours;
    setWorkingHours(updated);
    localStorage.setItem('workingHours', JSON.stringify(updated));
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    setIsEmployeeModalOpen(true);
  };

  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setIsEmployeeModalOpen(true);
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (window.confirm(t('common.confirm'))) {
      try {
        await dbService.deleteEmployee(employeeId);
        loadEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
    }
  };

  const handleSaveEmployee = async (employeeData) => {
    try {
      if (!businessId) {
        alert('Erreur: Aucune entreprise associée');
        return;
      }

      if (selectedEmployee?.id) {
        await dbService.updateEmployee(selectedEmployee.id, employeeData);
      } else {
        // Ajouter le business_id lors de la création
        await dbService.createEmployee({
          ...employeeData,
          business_id: businessId,
        });
      }
      setIsEmployeeModalOpen(false);
      setSelectedEmployee(null);
      loadEmployees();
    } catch (error) {
      console.error('Error saving employee:', error);
    }
  };

  const sections = [
    {
      id: 'workingHours',
      title: 'Horaires de travail',
      icon: Clock,
      content: (
        <div className="space-y-4">
          {[
            { key: 'monday', label: 'Lundi' },
            { key: 'tuesday', label: 'Mardi' },
            { key: 'wednesday', label: 'Mercredi' },
            { key: 'thursday', label: 'Jeudi' },
            { key: 'friday', label: 'Vendredi' },
            { key: 'saturday', label: 'Samedi' },
            { key: 'sunday', label: 'Dimanche' },
          ].map((d) => (
            <div key={d.key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
              <div className="w-28 font-medium text-gray-800 dark:text-gray-200">{d.label}</div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={workingHours[d.key].enabled}
                    onChange={(e) => {
                      const next = { ...workingHours, [d.key]: { ...workingHours[d.key], enabled: e.target.checked } };
                      saveWorkingHours(next);
                    }}
                  />
                  Ouvert
                </label>
                <input
                  type="time"
                  value={workingHours[d.key].start}
                  disabled={!workingHours[d.key].enabled}
                  onChange={(e) => {
                    const next = { ...workingHours, [d.key]: { ...workingHours[d.key], start: e.target.value } };
                    saveWorkingHours(next);
                  }}
                  className="px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <span className="text-gray-500">à</span>
                <input
                  type="time"
                  value={workingHours[d.key].end}
                  disabled={!workingHours[d.key].enabled}
                  onChange={(e) => {
                    const next = { ...workingHours, [d.key]: { ...workingHours[d.key], end: e.target.value } };
                    saveWorkingHours(next);
                  }}
                  className="px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          ))}
          <div className="text-right">
            <Button variant="secondary" size="sm" onClick={() => saveWorkingHours()}>
              Enregistrer
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: 'language',
      title: t('settings.language.title'),
      icon: Globe,
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              onClick={() => i18n.changeLanguage('fr')}
              className={`flex-1 px-4 py-3 rounded-md border-2 transition-colors ${
                i18n.language === 'fr'
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              {t('settings.language.french')}
            </button>
            <button
              onClick={() => i18n.changeLanguage('ar')}
              className={`flex-1 px-4 py-3 rounded-md border-2 transition-colors ${
                i18n.language === 'ar'
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              {t('settings.language.arabic')}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'theme',
      title: t('settings.theme.title'),
      icon: theme === 'light' ? Sun : Moon,
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              onClick={() => theme === 'dark' && toggleTheme()}
              className={`flex-1 px-4 py-3 rounded-md border-2 transition-colors flex items-center justify-center space-x-2 rtl:space-x-reverse ${
                theme === 'light'
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              <Sun className="h-5 w-5" />
              <span>{t('settings.theme.light')}</span>
            </button>
            <button
              onClick={() => theme === 'light' && toggleTheme()}
              className={`flex-1 px-4 py-3 rounded-md border-2 transition-colors flex items-center justify-center space-x-2 rtl:space-x-reverse ${
                theme === 'dark'
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              <Moon className="h-5 w-5" />
              <span>{t('settings.theme.dark')}</span>
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'services',
      title: 'Gestion des services',
      icon: SettingsIcon,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Gérez vos services, leurs durées et leurs prix
          </p>
          <Button 
            variant="primary" 
            icon={ArrowRight} 
            iconPosition="right"
            onClick={() => navigate('/services')} 
            size="sm"
          >
            Accéder à la gestion des services
          </Button>
        </div>
      ),
    },
    {
      id: 'employees',
      title: t('settings.employees.title'),
      icon: Users,
      content: (
        <div className="space-y-4">
          <Button variant="primary" icon={Plus} onClick={handleAddEmployee} size="sm">
            {t('settings.employees.add')}
          </Button>
          <div className="space-y-2">
            {employees.map((employee) => (
              <div
                key={employee.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{employee.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{employee.email}</p>
                </div>
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <button
                    onClick={() => handleEditEmployee(employee)}
                    className="text-primary-600 hover:text-primary-900 dark:text-primary-400"
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEmployee(employee.id)}
                    className="text-red-600 hover:text-red-900 dark:text-red-400"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'backup',
      title: t('settings.backup.title'),
      icon: Database,
      content: (
        <div className="space-y-4">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              onClick={() => saveSettings({ backupMode: 'local' })}
              className={`flex-1 px-4 py-3 rounded-md border-2 transition-colors ${
                settings.backupMode === 'local'
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              {t('settings.backup.local')}
            </button>
            <button
              onClick={() => saveSettings({ backupMode: 'cloud' })}
              className={`flex-1 px-4 py-3 rounded-md border-2 transition-colors ${
                settings.backupMode === 'cloud'
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              {t('settings.backup.cloud')}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'license',
      title: t('settings.license.title'),
      icon: CreditCard,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
            <p className="text-sm font-medium text-green-800 dark:text-green-300">
              {t('settings.license.status')}: {t('settings.license.active')}
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        {t('settings.title')}
      </h1>

      {/* Settings Sections */}
      <div className="space-y-4">
        {sections.map((section) => {
          const Icon = section.icon;
          const isExpanded = expandedSection === section.id;

          return (
            <Card key={section.id}>
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <Icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {section.title}
                  </h3>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </button>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  {section.content}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Employee Modal */}
      <Modal
        isOpen={isEmployeeModalOpen}
        onClose={() => {
          setIsEmployeeModalOpen(false);
          setSelectedEmployee(null);
        }}
        title={selectedEmployee ? t('common.edit') : t('settings.employees.add')}
      >
        <EmployeeForm
          employee={selectedEmployee}
          onSave={handleSaveEmployee}
          onCancel={() => {
            setIsEmployeeModalOpen(false);
            setSelectedEmployee(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default Settings;

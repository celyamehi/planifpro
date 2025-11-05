import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fr, arDZ } from 'date-fns/locale';
import { Plus, Users, Calendar, TrendingUp, XCircle, Clock } from 'lucide-react';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { dbService } from '../services/supabase';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    cancellations: 0,
    nextAppointment: null,
  });
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Get today's appointments
      const { data: appointments, error } = await dbService.getAppointments({ date: today });
      
      if (!error && appointments) {
        setTodayAppointments(appointments);
        
        // Calculate stats
        const cancelled = appointments.filter(apt => apt.status === 'cancelled').length;
        
        // Get current time
        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        // Find next upcoming appointment (after current time)
        const upcoming = appointments
          .filter(apt => 
            apt.status !== 'cancelled' && 
            apt.status !== 'completed' &&
            apt.time > currentTime  // Only future appointments
          )
          .sort((a, b) => a.time.localeCompare(b.time))[0];
        
        setStats({
          todayAppointments: appointments.length,
          cancellations: cancelled,
          nextAppointment: upcoming,
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const locale = i18n.language === 'ar' ? arDZ : fr;
  const today = format(new Date(), 'EEEE, d MMMM yyyy', { locale });

  const quickActions = [
    {
      label: t('dashboard.addAppointment'),
      icon: Plus,
      onClick: () => navigate('/planning/new'),
      color: 'primary',
    },
    {
      label: t('dashboard.clientsList'),
      icon: Users,
      onClick: () => navigate('/clients'),
      color: 'secondary',
    },
    {
      label: t('dashboard.fullPlanning'),
      icon: Calendar,
      onClick: () => navigate('/planning'),
      color: 'secondary',
    },
  ];

  const statCards = [
    {
      label: 'RDV aujourd\'hui',
      value: stats.todayAppointments,
      icon: Calendar,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      description: 'Total des rendez-vous'
    },
    {
      label: 'Annulations',
      value: stats.cancellations,
      icon: XCircle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-100 dark:bg-red-900/20',
      description: 'Rendez-vous annulés aujourd\'hui'
    },
    {
      label: 'Prochain RDV',
      value: stats.nextAppointment ? stats.nextAppointment.time : 'Aucun',
      icon: Clock,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      description: stats.nextAppointment ? stats.nextAppointment.clients?.name : 'Pas de RDV à venir'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {t('dashboard.title')}
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {today}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickActions.map((action, index) => (
          <Button
            key={index}
            variant={action.color}
            icon={action.icon}
            onClick={action.onClick}
            fullWidth
            size="lg"
          >
            {action.label}
          </Button>
        ))}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-4 rtl:ml-0 rtl:mr-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                  {stat.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {stat.description}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Today's Appointments */}
      <Card title={t('dashboard.todayDate')}>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
          </div>
        ) : todayAppointments.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">{t('common.noData')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center space-x-4 rtl:space-x-reverse">
                  <div className={`w-2 h-12 rounded-full ${
                    appointment.status === 'confirmed' ? 'bg-green-500' :
                    appointment.status === 'pending' ? 'bg-yellow-500' :
                    appointment.status === 'cancelled' ? 'bg-red-500' :
                    'bg-blue-500'
                  }`} />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {appointment.clients?.name || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {appointment.service}
                    </p>
                  </div>
                </div>
                <div className="text-right rtl:text-left">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {appointment.time}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {appointment.duration} min
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Plus, Filter, Printer, Bell } from 'lucide-react';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import { dbService } from '../services/supabase';
import AppointmentForm from '../components/Forms/AppointmentForm';

const Planning = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  const [appointments, setAppointments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedEmployee]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load employees
      const { data: employeesData } = await dbService.getEmployees();
      if (employeesData) setEmployees(employeesData);

      // Load appointments
      const filters = selectedEmployee !== 'all' ? { employeeId: selectedEmployee } : {};
      const { data: appointmentsData } = await dbService.getAppointments(filters);
      
      if (appointmentsData) {
        setAppointments(appointmentsData);
      }
    } catch (error) {
      console.error('Error loading planning data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateClick = (arg) => {
    setSelectedAppointment({
      date: arg.dateStr,
      time: arg.date.toTimeString().slice(0, 5),
    });
    setIsModalOpen(true);
  };

  const handleEventClick = (clickInfo) => {
    const appointment = appointments.find(apt => apt.id === clickInfo.event.id);
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleAppointmentSave = async (appointmentData) => {
    try {
      if (selectedAppointment?.id) {
        await dbService.updateAppointment(selectedAppointment.id, appointmentData);
      } else {
        await dbService.createAppointment(appointmentData);
      }
      setIsModalOpen(false);
      setSelectedAppointment(null);
      loadData();
    } catch (error) {
      console.error('Error saving appointment:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const calendarEvents = appointments.map(apt => ({
    id: apt.id,
    title: `${apt.clients?.name || 'N/A'} - ${apt.service}`,
    start: `${apt.date}T${apt.time}`,
    end: `${apt.date}T${apt.time}`,
    backgroundColor: 
      apt.status === 'confirmed' ? '#10b981' :
      apt.status === 'pending' ? '#f59e0b' :
      apt.status === 'cancelled' ? '#ef4444' :
      '#3b82f6',
    borderColor: 
      apt.status === 'confirmed' ? '#059669' :
      apt.status === 'pending' ? '#d97706' :
      apt.status === 'cancelled' ? '#dc2626' :
      '#2563eb',
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t('planning.title')}
        </h1>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setSelectedAppointment(null);
              setIsModalOpen(true);
            }}
          >
            {t('planning.actions.add')}
          </Button>
          <Button variant="secondary" icon={Filter}>
            {t('planning.actions.filter')}
          </Button>
          <Button variant="secondary" icon={Printer} onClick={handlePrint}>
            {t('planning.actions.print')}
          </Button>
          <Button variant="secondary" icon={Bell}>
            {t('planning.actions.sendReminder')}
          </Button>
        </div>
      </div>

      {/* Employee Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('planning.filterByEmployee')}
        </label>
        <select
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">{t('planning.allEmployees')}</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>
      </div>

      {/* Calendar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
          </div>
        ) : (
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            buttonText={{
              today: t('dashboard.todayDate'),
              month: t('planning.views.month'),
              week: t('planning.views.week'),
              day: t('planning.views.day'),
            }}
            locale={i18n.language}
            events={calendarEvents}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            editable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            slotMinTime="08:00:00"
            slotMaxTime="20:00:00"
            height="auto"
            allDaySlot={false}
          />
        )}
      </div>

      {/* Appointment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAppointment(null);
        }}
        title={selectedAppointment?.id ? t('appointment.edit') : t('appointment.new')}
        size="lg"
      >
        <AppointmentForm
          appointment={selectedAppointment}
          onSave={handleAppointmentSave}
          onCancel={() => {
            setIsModalOpen(false);
            setSelectedAppointment(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default Planning;

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Calendar, Clock, User, Phone, FileText } from 'lucide-react';
import Button from '../UI/Button';
import { dbService } from '../../services/supabase';

const AppointmentForm = ({ appointment, onSave, onCancel }) => {
  const { t } = useTranslation();
  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const [clientsRes, employeesRes] = await Promise.all([
        dbService.getClients(),
        dbService.getEmployees(),
      ]);
      
      if (clientsRes.data) setClients(clientsRes.data);
      if (employeesRes.data) setEmployees(employeesRes.data);
    } catch (error) {
      console.error('Error loading form data:', error);
    }
  };

  // Fonction pour vérifier la disponibilité de l'employé
  const checkEmployeeAvailability = async (employeeId, date, time, duration) => {
    try {
      // Récupérer tous les RDV de cet employé pour cette date
      const { data: existingAppointments } = await dbService.getAppointments({
        employeeId: employeeId,
        date: date
      });

      if (!existingAppointments || existingAppointments.length === 0) {
        return { available: true };
      }

      // Convertir l'heure du nouveau RDV en minutes
      const [newHour, newMinute] = time.split(':').map(Number);
      const newStartMinutes = newHour * 60 + newMinute;
      const newEndMinutes = newStartMinutes + parseInt(duration);

      // Vérifier les conflits avec les RDV existants (sauf annulés)
      for (const apt of existingAppointments) {
        // Ignorer le RDV actuel si on modifie
        if (appointment?.id && apt.id === appointment.id) continue;
        
        // Ignorer les RDV annulés
        if (apt.status === 'cancelled') continue;

        // Convertir l'heure du RDV existant en minutes
        const [existingHour, existingMinute] = apt.time.split(':').map(Number);
        const existingStartMinutes = existingHour * 60 + existingMinute;
        const existingEndMinutes = existingStartMinutes + parseInt(apt.duration);

        // Vérifier le chevauchement
        const hasConflict = (
          (newStartMinutes >= existingStartMinutes && newStartMinutes < existingEndMinutes) ||
          (newEndMinutes > existingStartMinutes && newEndMinutes <= existingEndMinutes) ||
          (newStartMinutes <= existingStartMinutes && newEndMinutes >= existingEndMinutes)
        );

        if (hasConflict) {
          const employeeName = employees.find(e => e.id === employeeId)?.name || 'Cet employé';
          return {
            available: false,
            message: `❌ ${employeeName} est déjà occupé(e) de ${apt.time} à ${formatTime(existingEndMinutes)} (${apt.service} - ${apt.clients?.name})`,
            conflictingAppointment: apt,
            suggestedTime: formatTime(existingEndMinutes)
          };
        }
      }

      return { available: true };
    } catch (error) {
      console.error('Error checking availability:', error);
      return { available: true }; // En cas d'erreur, on laisse passer
    }
  };

  // Fonction pour formater les minutes en HH:MM
  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  // Vérification en temps réel de la disponibilité
  const checkAvailabilityRealTime = async (employeeId, date, time, duration) => {
    if (!employeeId || !date || !time || !duration) {
      setAvailabilityError(null);
      return;
    }

    setCheckingAvailability(true);
    const result = await checkEmployeeAvailability(employeeId, date, time, duration);
    
    if (!result.available) {
      setAvailabilityError(result.message);
    } else {
      setAvailabilityError(null);
    }
    setCheckingAvailability(false);
  };

  const validationSchema = Yup.object({
    client_id: Yup.string().required(t('common.error')),
    employee_id: Yup.string().required(t('common.error')),
    service: Yup.string().required(t('common.error')),
    date: Yup.date().required(t('common.error')),
    time: Yup.string().required(t('common.error')),
    duration: Yup.number().min(15).required(t('common.error')),
    phone: Yup.string(),
    notes: Yup.string(),
    send_reminder: Yup.boolean(),
    status: Yup.string().required(t('common.error')),
  });

  const initialValues = {
    client_id: appointment?.client_id || '',
    employee_id: appointment?.employee_id || '',
    service: appointment?.service || '',
    date: appointment?.date || new Date().toISOString().split('T')[0],
    time: appointment?.time || '09:00',
    duration: appointment?.duration || 60,
    phone: appointment?.phone || '',
    notes: appointment?.notes || '',
    send_reminder: appointment?.send_reminder || true,
    status: appointment?.status || 'pending',
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setLoading(true);
      setAvailabilityError(null);

      // Vérifier la disponibilité de l'employé
      const availabilityCheck = await checkEmployeeAvailability(
        values.employee_id,
        values.date,
        values.time,
        values.duration
      );

      if (!availabilityCheck.available) {
        // Employé non disponible
        setAvailabilityError(availabilityCheck.message);
        setLoading(false);
        setSubmitting(false);
        
        // Scroll vers le haut pour voir l'erreur
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Si disponible, sauvegarder
      await onSave(values);
      setAvailabilityError(null);
    } catch (error) {
      console.error('Error submitting form:', error);
      setAvailabilityError('❌ Erreur lors de la vérification de disponibilité');
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isSubmitting, values, setFieldValue }) => (
        <Form className="space-y-6">
          {/* Erreur de disponibilité */}
          {availabilityError && (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 dark:text-red-200 font-medium">
                    {availabilityError}
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-300 mt-2">
                    💡 Suggestions : Choisissez un autre employé ou une autre heure
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Client Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <User className="inline h-4 w-4 mr-2" />
              {t('appointment.client')} *
            </label>
            <Field
              as="select"
              name="client_id"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">{t('common.search')}</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name} - {client.phone}
                </option>
              ))}
            </Field>
            <ErrorMessage name="client_id" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Phone className="inline h-4 w-4 mr-2" />
              {t('appointment.phone')}
            </label>
            <Field
              type="tel"
              name="phone"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="+33 6 12 34 56 78"
            />
            <ErrorMessage name="phone" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Employee Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('settings.employees.name')} *
            </label>
            <Field
              as="select"
              name="employee_id"
              onChange={(e) => {
                setFieldValue('employee_id', e.target.value);
                checkAvailabilityRealTime(e.target.value, values.date, values.time, values.duration);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">{t('common.search')}</option>
              {employees.map(employee => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </Field>
            <ErrorMessage name="employee_id" component="div" className="text-red-500 text-sm mt-1" />
            {checkingAvailability && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                🔍 Vérification de la disponibilité...
              </p>
            )}
          </div>

          {/* Service */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('appointment.service')} *
            </label>
            <Field
              type="text"
              name="service"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Coupe, Consultation, Révision..."
            />
            <ErrorMessage name="service" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="inline h-4 w-4 mr-2" />
                {t('appointment.date')} *
              </label>
              <Field
                type="date"
                name="date"
                onChange={(e) => {
                  setFieldValue('date', e.target.value);
                  checkAvailabilityRealTime(values.employee_id, e.target.value, values.time, values.duration);
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <ErrorMessage name="date" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Clock className="inline h-4 w-4 mr-2" />
                {t('appointment.time')} *
              </label>
              <Field
                type="time"
                name="time"
                onChange={(e) => {
                  setFieldValue('time', e.target.value);
                  checkAvailabilityRealTime(values.employee_id, values.date, e.target.value, values.duration);
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <ErrorMessage name="time" component="div" className="text-red-500 text-sm mt-1" />
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('appointment.duration')} (minutes) *
            </label>
            <Field
              type="number"
              name="duration"
              min="15"
              step="15"
              onChange={(e) => {
                setFieldValue('duration', e.target.value);
                checkAvailabilityRealTime(values.employee_id, values.date, values.time, e.target.value);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <ErrorMessage name="duration" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Statut *
            </label>
            <Field
              as="select"
              name="status"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="pending">{t('appointment.status.pending')}</option>
              <option value="confirmed">{t('appointment.status.confirmed')}</option>
              <option value="cancelled">{t('appointment.status.cancelled')}</option>
              <option value="completed">{t('appointment.status.completed')}</option>
            </Field>
            <ErrorMessage name="status" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <FileText className="inline h-4 w-4 mr-2" />
              {t('appointment.notes')}
            </label>
            <Field
              as="textarea"
              name="notes"
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder={t('appointment.notes')}
            />
            <ErrorMessage name="notes" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Send Reminder Checkbox */}
          <div className="flex items-center">
            <Field
              type="checkbox"
              name="send_reminder"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label className="ml-2 rtl:ml-0 rtl:mr-2 block text-sm text-gray-700 dark:text-gray-300">
              {t('appointment.sendAutoReminder')}
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading || isSubmitting}
              disabled={loading || isSubmitting}
            >
              {t('common.save')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              fullWidth
              onClick={onCancel}
              disabled={loading || isSubmitting}
            >
              {t('common.cancel')}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default AppointmentForm;

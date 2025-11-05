import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { User, Mail, Briefcase, CheckSquare } from 'lucide-react';
import Button from '../UI/Button';
import { dbService } from '../../services/supabase';

const EmployeeForm = ({ employee, onSave, onCancel }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const { data } = await dbService.getServices();
        if (data) setServices(data);
      } catch {}
    };
    loadServices();
    // Initialiser les services cochés si édition
    if (employee?.services) {
      setSelectedServices(Array.isArray(employee.services) ? employee.services : []);
    }
  }, [employee]);

  const validationSchema = Yup.object({
    name: Yup.string().required(t('common.error')),
    email: Yup.string().email(t('common.error')).required(t('common.error')),
    role: Yup.string().required(t('common.error')),
  });

  const initialValues = {
    name: employee?.name || '',
    email: employee?.email || '',
    role: employee?.role || 'employee',
    services: employee?.services || [],
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setLoading(true);
      await onSave({ ...values, services: selectedServices });
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  const toggleService = (serviceId) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isSubmitting }) => (
        <Form className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <User className="inline h-4 w-4 mr-2" />
              {t('settings.employees.name')} *
            </label>
            <Field
              type="text"
              name="name"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder={t('settings.employees.name')}
            />
            <ErrorMessage name="name" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Mail className="inline h-4 w-4 mr-2" />
              {t('settings.employees.email')} *
            </label>
            <Field
              type="email"
              name="email"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="employee@example.com"
            />
            <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Briefcase className="inline h-4 w-4 mr-2" />
              {t('settings.employees.role')} *
            </label>
            <Field
              as="select"
              name="role"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="admin">Admin</option>
              <option value="employee">Employé</option>
              <option value="readonly">Lecture seule</option>
            </Field>
            <ErrorMessage name="role" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          {/* Services dédiés */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <CheckSquare className="inline h-4 w-4 mr-2" />
              Services dédiés
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-md p-3 bg-gray-50 dark:bg-gray-800">
              {services.length === 0 ? (
                <p className="text-gray-500 text-sm">Aucun service configuré</p>
              ) : (
                services.map(service => (
                  <label key={service.id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 p-1 rounded">
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(service.id)}
                      onChange={() => toggleService(service.id)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{service.name}</span>
                  </label>
                ))
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Sélectionnez les services que cet employé peut effectuer.</p>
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

export default EmployeeForm;

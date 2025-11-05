import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Clock, 
  DollarSign, 
  Search,
  ArrowLeft,
  Check,
  X
} from 'lucide-react';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import Modal from '../components/UI/Modal';
import { dbService } from '../services/supabase';
import { useBusiness } from '../contexts/BusinessContext';

const ServicesManagement = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { businessId } = useBusiness();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    duration: 60,
    price: '',
    description: '',
    active: true,
  });

  useEffect(() => {
    // Always load services in demo mode, or when businessId is available
    const isDemo = typeof window !== 'undefined' && window.localStorage.getItem('demo') === '1';
    if (businessId || isDemo) {
      loadServices();
    }
  }, [businessId]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const { data, error } = await dbService.getServices(businessId);
      if (!error && data) {
        setServices(data);
      }
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddService = () => {
    setSelectedService(null);
    setFormData({
      name: '',
      duration: 60,
      price: '',
      description: '',
      active: true,
    });
    setIsModalOpen(true);
  };

  const handleEditService = (service) => {
    setSelectedService(service);
    setFormData({
      name: service.name,
      duration: service.duration,
      price: service.price || '',
      description: service.description || '',
      active: service.active,
    });
    setIsModalOpen(true);
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) {
      try {
        const { error } = await dbService.deleteService(serviceId);
        if (!error) {
          loadServices();
          alert('Service supprimé avec succès');
        } else {
          alert('Erreur lors de la suppression: ' + error.message);
        }
      } catch (error) {
        console.error('Error deleting service:', error);
        alert('Erreur: ' + error.message);
      }
    }
  };

  const handleToggleActive = async (service) => {
    try {
      const { error } = await dbService.updateService(service.id, {
        active: !service.active,
      });
      if (!error) {
        loadServices();
      } else {
        alert('Erreur lors de la mise à jour: ' + error.message);
      }
    } catch (error) {
      console.error('Error toggling service:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.duration) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!businessId) {
      alert('Erreur: Aucune entreprise associée');
      return;
    }

    try {
      const serviceData = {
        ...formData,
        business_id: businessId,
        price: formData.price ? parseFloat(formData.price) : null,
      };

      if (selectedService?.id) {
        // Update
        const { error } = await dbService.updateService(selectedService.id, serviceData);
        if (error) {
          alert('Erreur lors de la mise à jour: ' + error.message);
          return;
        }
        alert('Service modifié avec succès');
      } else {
        // Create
        const { error } = await dbService.createService(serviceData);
        if (error) {
          alert('Erreur lors de la création: ' + error.message);
          return;
        }
        alert('Service ajouté avec succès');
      }

      setIsModalOpen(false);
      setSelectedService(null);
      loadServices();
    } catch (error) {
      console.error('Error saving service:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const filteredServices = searchTerm
    ? services.filter(service =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : services;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Gestion des services
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Gérez vos services et leurs durées
            </p>
          </div>
          <Button
            variant="primary"
            icon={Plus}
            onClick={handleAddService}
          >
            Ajouter un service
          </Button>
        </div>
      </div>

      {/* Content */}
      <div>
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un service..."
              className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Services List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : filteredServices.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm ? 'Aucun service trouvé' : 'Aucun service configuré'}
              </p>
              {!searchTerm && (
                <Button
                  variant="primary"
                  icon={Plus}
                  onClick={handleAddService}
                  className="mt-4"
                >
                  Ajouter votre premier service
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <Card key={service.id} className="hover:shadow-lg transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleToggleActive(service)}
                      className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${
                        service.active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {service.active ? 'Actif' : 'Inactif'}
                    </button>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{service.duration} minutes</span>
                    </div>
                    {service.price && (
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <DollarSign className="h-4 w-4 mr-2" />
                        <span>{service.price} €</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2 rtl:space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Edit}
                      onClick={() => handleEditService(service)}
                      fullWidth
                    >
                      Modifier
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={Trash2}
                      onClick={() => handleDeleteService(service.id)}
                      fullWidth
                    >
                      Supprimer
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal for Add/Edit Service */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedService ? 'Modifier le service' : 'Ajouter un service'}
      >
        <form onSubmit={handleSaveService} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom du service *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Ex: Coupe homme"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Durée (minutes) *
            </label>
            <input
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
              required
              min="15"
              step="15"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Prix (€) - optionnel
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              min="0"
              step="0.01"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="0.00"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description - optionnel
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Description du service..."
            />
          </div>

          {/* Active */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="active"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="active" className="ml-2 block text-sm text-gray-900 dark:text-white">
              Service actif
            </label>
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 rtl:space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="submit"
              variant="primary"
              icon={Check}
              fullWidth
            >
              {selectedService ? 'Modifier' : 'Ajouter'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              icon={X}
              onClick={() => setIsModalOpen(false)}
              fullWidth
            >
              Annuler
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ServicesManagement;

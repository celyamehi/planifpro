import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  MapPin, 
  ChevronRight, 
  ChevronLeft,
  Check,
  Plus,
  Trash2
} from 'lucide-react';
import Button from '../components/UI/Button';
import { supabase } from '../services/supabase';

const SignUp = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Account Info
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');

  // Step 2: Business Info
  const [businessName, setBusinessName] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [selectedSector, setSelectedSector] = useState('');

  // Step 3: Services
  const [services, setServices] = useState([]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState(60);
  const [newServicePrice, setNewServicePrice] = useState('');

  const sectors = [
    { 
      id: 'medical', 
      name: 'Cabinet médical', 
      icon: '🏥',
      defaultServices: [
        { name: 'Consultation générale', duration: 30 },
        { name: 'Consultation spécialisée', duration: 45 },
        { name: 'Suivi médical', duration: 20 },
      ]
    },
    { 
      id: 'beauty_salon', 
      name: 'Salon de coiffure', 
      icon: '💇',
      defaultServices: [
        { name: 'Coupe homme', duration: 30 },
        { name: 'Coupe femme', duration: 45 },
        { name: 'Coloration', duration: 90 },
        { name: 'Brushing', duration: 30 },
      ]
    },
    { 
      id: 'nail_salon', 
      name: 'Onglerie', 
      icon: '💅',
      defaultServices: [
        { name: 'Manucure', duration: 45 },
        { name: 'Pédicure', duration: 60 },
        { name: 'Pose vernis semi-permanent', duration: 60 },
        { name: 'Pose ongles en gel', duration: 90 },
      ]
    },
    { 
      id: 'spa', 
      name: 'Centre de bien-être / Spa', 
      icon: '🧖',
      defaultServices: [
        { name: 'Massage relaxant', duration: 60 },
        { name: 'Massage thérapeutique', duration: 90 },
        { name: 'Soin du visage', duration: 60 },
        { name: 'Hammam', duration: 45 },
      ]
    },
    { 
      id: 'garage', 
      name: 'Garage automobile', 
      icon: '🔧',
      defaultServices: [
        { name: 'Vidange', duration: 30 },
        { name: 'Révision complète', duration: 120 },
        { name: 'Diagnostic', duration: 45 },
        { name: 'Changement pneus', duration: 60 },
      ]
    },
    { 
      id: 'dental', 
      name: 'Cabinet dentaire', 
      icon: '🦷',
      defaultServices: [
        { name: 'Consultation', duration: 30 },
        { name: 'Détartrage', duration: 45 },
        { name: 'Soin dentaire', duration: 60 },
        { name: 'Extraction', duration: 30 },
      ]
    },
    { 
      id: 'fitness', 
      name: 'Salle de sport / Coaching', 
      icon: '💪',
      defaultServices: [
        { name: 'Séance coaching individuel', duration: 60 },
        { name: 'Séance groupe', duration: 45 },
        { name: 'Évaluation physique', duration: 30 },
      ]
    },
    { 
      id: 'other', 
      name: 'Autre', 
      icon: '📋',
      defaultServices: []
    },
  ];

  const toggleLanguage = () => {
    const newLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(newLang);
  };

  const handleSectorSelect = (sector) => {
    setSelectedSector(sector.id);
    // Load default services for the sector
    const defaultServices = sector.defaultServices.map((service, index) => ({
      id: Date.now() + index,
      name: service.name,
      duration: service.duration,
      price: '',
    }));
    setServices(defaultServices);
  };

  const addService = () => {
    if (newServiceName && newServiceDuration) {
      setServices([
        ...services,
        {
          id: Date.now(),
          name: newServiceName,
          duration: newServiceDuration,
          price: newServicePrice,
        },
      ]);
      setNewServiceName('');
      setNewServiceDuration(60);
      setNewServicePrice('');
    }
  };

  const removeService = (id) => {
    setServices(services.filter(service => service.id !== id));
  };

  const handleNext = () => {
    setError('');
    
    if (step === 1) {
      if (!email || !password || !confirmPassword || !fullName) {
        setError('Veuillez remplir tous les champs');
        return;
      }
      if (password !== confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        return;
      }
      if (password.length < 6) {
        setError('Le mot de passe doit contenir au moins 6 caractères');
        return;
      }
    }
    
    if (step === 2) {
      if (!businessName || !selectedSector) {
        setError('Veuillez remplir tous les champs obligatoires');
        return;
      }
    }
    
    if (step === 3) {
      if (services.length === 0) {
        setError('Veuillez ajouter au moins un service');
        return;
      }
    }
    
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigate('/login');
    }
  };

  const handleSignUp = async () => {
    try {
      setLoading(true);
      setError('');

      // 1. Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (authError) throw authError;

      if (!authData.user) {
        throw new Error('Erreur lors de la création du compte');
      }

      console.log('User created:', authData.user.id);

      // 2. Create business
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .insert([
          {
            user_id: authData.user.id,
            name: businessName,
            sector: selectedSector,
            phone: businessPhone,
            address: businessAddress,
          },
        ])
        .select()
        .single();

      if (businessError) throw businessError;

      console.log('Business created:', businessData.id);

      // 3. Create services
      const servicesData = services.map(service => ({
        business_id: businessData.id,
        name: service.name,
        duration: service.duration,
        price: service.price ? parseFloat(service.price) : null,
      }));

      const { error: servicesError } = await supabase
        .from('services')
        .insert(servicesData);

      if (servicesError) throw servicesError;

      console.log('Services created');

      // 4. Create default employee (the owner)
      const { error: employeeError } = await supabase
        .from('employees')
        .insert([
          {
            business_id: businessData.id,
            name: fullName,
            email: email,
            role: 'admin',
          },
        ]);

      if (employeeError) throw employeeError;

      console.log('Employee created');

      alert('Inscription réussie ! Vérifiez votre email pour confirmer votre compte.');
      navigate('/login');
    } catch (error) {
      console.error('Error during sign up:', error);
      setError(error.message || 'Une erreur est survenue lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-darkText mb-2">
                Créer un compte
              </h2>
              <p className="text-lightText">
                Étape 1/3 : Informations du compte
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom complet *
              </label>
              <div className="relative">
                <User className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Jean Dupont"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="email@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mot de passe *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirmer le mot de passe *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-darkText mb-2">
                Informations de l'entreprise
              </h2>
              <p className="text-lightText">
                Étape 2/3 : Secteur d'activité
              </p>
            </div>

            {/* Business Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom de l'entreprise *
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Salon Belle Vie"
              />
            </div>

            {/* Business Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Téléphone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
            </div>

            {/* Business Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Adresse
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 rtl:left-auto rtl:right-3 top-3 h-5 w-5 text-gray-400" />
                <textarea
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  rows="2"
                  className="w-full pl-10 rtl:pl-3 rtl:pr-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="123 Rue de la Paix, 75001 Paris"
                />
              </div>
            </div>

            {/* Sector Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Secteur d'activité *
              </label>
              <div className="grid grid-cols-2 gap-3">
                {sectors.map((sector) => (
                  <button
                    key={sector.id}
                    onClick={() => handleSectorSelect(sector)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedSector === sector.id
                        ? 'border-primary-400 bg-lavender'
                        : 'border-gray-200 bg-white hover:border-primary-200'
                    }`}
                  >
                    <div className="text-3xl mb-2">{sector.icon}</div>
                    <div className="text-sm font-medium text-darkText text-center">
                      {sector.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-darkText mb-2">
                Vos services
              </h2>
              <p className="text-lightText">
                Étape 3/3 : Configuration des services
              </p>
            </div>

            {/* Services List */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200"
                >
                  <div className="flex-1">
                    <p className="font-medium text-darkText">{service.name}</p>
                    <p className="text-sm text-lightText">
                      {service.duration} min
                      {service.price && ` • ${service.price} €`}
                    </p>
                  </div>
                  <button
                    onClick={() => removeService(service.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Service */}
            <div className="border-t pt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">
                Ajouter un service
              </h3>
              
              <div className="space-y-3">
                <input
                  type="text"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="Nom du service"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Durée (min)
                    </label>
                    <input
                      type="number"
                      value={newServiceDuration}
                      onChange={(e) => setNewServiceDuration(parseInt(e.target.value))}
                      min="15"
                      step="15"
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Prix (€) - optionnel
                    </label>
                    <input
                      type="number"
                      value={newServicePrice}
                      onChange={(e) => setNewServicePrice(e.target.value)}
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
                
                <Button
                  variant="secondary"
                  icon={Plus}
                  onClick={addService}
                  fullWidth
                  disabled={!newServiceName || !newServiceDuration}
                >
                  Ajouter ce service
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-lightLavender px-4 py-8">
      <div className="max-w-md w-full">
        {/* Language Toggle */}
        <div className="flex justify-end mb-4">
          <button
            onClick={toggleLanguage}
            className="flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100">
              🌐
            </span>
            <span className="text-sm font-medium text-gray-700">
              {i18n.language === 'fr' ? 'FR / AR' : 'AR / FR'}
            </span>
          </button>
        </div>

        {/* Sign Up Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img 
              src="/wDQuPs71Si2RFDQtRZr2LQ.jpg" 
              alt="PlanifPro Logo" 
              className="h-20 w-20 object-contain rounded-2xl shadow-lg"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Step Content */}
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="mt-8 space-y-3">
            {step < 3 ? (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleNext}
                  icon={ChevronRight}
                  iconPosition="right"
                >
                  Suivant
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={handleBack}
                  icon={ChevronLeft}
                >
                  Retour
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleSignUp}
                  loading={loading}
                  disabled={loading}
                  icon={Check}
                >
                  Créer mon compte
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={handleBack}
                  disabled={loading}
                  icon={ChevronLeft}
                >
                  Retour
                </Button>
              </>
            )}
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t('auth.hasAccount')}{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-primary-600 hover:text-primary-500 dark:text-primary-400 font-medium"
              >
                {t('auth.signIn')}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;

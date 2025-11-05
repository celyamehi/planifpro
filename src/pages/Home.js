import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle, 
  Globe,
  Sparkles,
  ArrowRight,
  Star,
  Shield,
  Zap,
  Phone,
  List,
  Sun,
  Moon
} from 'lucide-react';
import Button from '../components/UI/Button';

const Home = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(newLang);
  };

  const features = [
    {
      icon: Calendar,
      title: i18n.language === 'fr' ? 'Gestion de Planning' : 'إدارة المواعيد',
      description: i18n.language === 'fr'
        ? 'Planifiez et visualisez vos rendez-vous avec un calendrier intuitif'
        : 'خطط واعرض مواعيدك عبر تقويم بديهي'
    },
    {
      icon: Users,
      title: i18n.language === 'fr' ? 'Gestion des Clients' : 'إدارة العملاء',
      description: i18n.language === 'fr'
        ? 'Recherche, historique et fiches clients complètes'
        : 'بحث، سجل، وبطاقات عملاء كاملة'
    },
    {
      icon: Phone,
      title: i18n.language === 'fr' ? 'Appels à faire' : 'مكالمات يجب إجراؤها',
      description: i18n.language === 'fr'
        ? 'Confirmez les rendez-vous de demain avec filtres avancés'
        : 'تأكيد مواعيد الغد مع فلاتر متقدمة'
    },
    {
      icon: List,
      title: i18n.language === 'fr' ? 'Gestion des Services' : 'إدارة الخدمات',
      description: i18n.language === 'fr'
        ? 'Créez et gérez vos services, durées et tarifs'
        : 'إنشاء وإدارة خدماتك ومددها وأسعارها'
    },
    {
      icon: Globe,
      title: i18n.language === 'fr' ? 'Multilingue FR/AR' : 'متعدد اللغات فر/ع',
      description: i18n.language === 'fr'
        ? 'Interface bilingue français / arabe'
        : 'واجهة ثنائية اللغة الفرنسية / العربية'
    },
    {
      icon: Sun,
      title: i18n.language === 'fr' ? 'Thème clair / sombre' : 'سمة فاتحة / داكنة',
      description: i18n.language === 'fr'
        ? 'Basculez facilement entre clair et sombre'
        : 'التبديل بسهولة بين الفاتح والداكن'
    }
  ];

  const stats = [
    { value: '10K+', label: i18n.language === 'fr' ? 'Utilisateurs' : 'مستخدمون' },
    { value: '50K+', label: i18n.language === 'fr' ? 'Rendez-vous' : 'مواعيد' },
    { value: '99%', label: i18n.language === 'fr' ? 'Satisfaction' : 'رضا' },
    { value: '24/7', label: i18n.language === 'fr' ? 'Support' : 'دعم' }
  ];

  const testimonials = [
    {
      name: 'Dr. Sarah Martin',
      role: i18n.language === 'fr' ? 'Médecin généraliste' : 'طبيب عام',
      comment: i18n.language === 'fr'
        ? 'PlanifPro a transformé la gestion de mon cabinet. Plus simple, plus efficace !'
        : 'غيّر PlanifPro إدارة عيادتي. أبسط وأكثر كفاءة!',
      rating: 5
    },
    {
      name: 'Ahmed Benali',
      role: i18n.language === 'fr' ? 'Salon de coiffure' : 'صالون حلاقة',
      comment: i18n.language === 'fr'
        ? 'Mes clients adorent les rappels automatiques. Moins d\'absences !'
        : 'يحب عملائي التذكيرات التلقائية. غياب أقل!',
      rating: 5
    },
    {
      name: 'Marie Dubois',
      role: i18n.language === 'fr' ? 'Esthéticienne' : 'خبيرة تجميل',
      comment: i18n.language === 'fr'
        ? 'Interface intuitive et support réactif. Je recommande vivement !'
        : 'واجهة بديهية ودعم سريع الاستجابة. أوصي بشدة!',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      {/* Header/Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <img 
                src="/wDQuPs71Si2RFDQtRZr2LQ.jpg" 
                alt="PlanifPro Logo" 
                className="h-10 w-10 object-contain rounded-lg"
              />
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                PlanifPro
              </span>
            </div>

            {/* Navigation */}
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <button
                onClick={toggleLanguage}
                className="flex items-center space-x-2 rtl:space-x-reverse px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Globe className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {i18n.language.toUpperCase()}
                </span>
              </button>
              <Button
                variant="secondary"
                onClick={() => navigate('/login')}
              >
                {t('auth.signIn')}
              </Button>
              <Button
                variant="primary"
                onClick={() => navigate('/signup')}
              >
                {t('auth.signUp')}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-2 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-8">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                {i18n.language === 'fr' ? 'Solution N°1 de gestion de rendez-vous' : 'الحل رقم 1 لإدارة المواعيد'}
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6">
              {i18n.language === 'fr' ? (
                <>
                  Gérez vos rendez-vous
                  <br />
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    en toute simplicité
                  </span>
                </>
              ) : (
                <>
                  إدارة مواعيدك
                  <br />
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    بكل بساطة
                  </span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-12">
              {i18n.language === 'fr'
                ? 'Organisez votre planning, gérez vos clients et développez votre activité avec PlanifPro. La solution tout-en-un pour les professionnels.'
                : 'نظم جدولك، أدر عملائك وطور نشاطك مع PlanifPro. الحل الشامل للمحترفين.'}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/signup')}
                icon={ArrowRight}
              >
                {i18n.language === 'fr' ? 'Commencer gratuitement' : 'ابدأ مجانًا'}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  try {
                    if (typeof window !== 'undefined') {
                      window.localStorage.setItem('demo', '1');
                    }
                  } catch {}
                  navigate('/dashboard');
                }}
              >
                {i18n.language === 'fr' ? 'Voir une démo' : 'شاهد عرضًا توضيحيًا'}
              </Button>
            </div>

            {/* Trust Badge */}
            <div className="mt-12 flex items-center justify-center space-x-6 rtl:space-x-reverse text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>{i18n.language === 'fr' ? 'Gratuit pendant 14 jours' : 'مجاني لمدة 14 يومًا'}</span>
              </div>
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>{i18n.language === 'fr' ? 'Sans carte bancaire' : 'بدون بطاقة ائتمان'}</span>
              </div>
              <div className="flex items-center space-x-1 rtl:space-x-reverse">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>{i18n.language === 'fr' ? 'Support 24/7' : 'دعم 24/7'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 dark:bg-purple-600 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-30 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-pink-300 dark:bg-pink-600 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-300 dark:bg-blue-600 rounded-full mix-blend-multiply dark:mix-blend-soft-light filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {i18n.language === 'fr' ? 'Tout ce dont vous avez besoin' : 'كل ما تحتاجه'}
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              {i18n.language === 'fr'
                ? 'Des fonctionnalités puissantes pour gérer votre activité efficacement'
                : 'ميزات قوية لإدارة نشاطك بكفاءة'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {i18n.language === 'fr' ? 'Ce que disent nos clients' : 'ما يقوله عملاؤنا'}
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              {i18n.language === 'fr'
                ? 'Rejoignez des milliers de professionnels satisfaits'
                : 'انضم إلى آلاف المحترفين الراضين'}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg"
              >
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4 italic">
                  "{testimonial.comment}"
                </p>
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-center shadow-2xl">
            <Zap className="h-16 w-16 text-white mx-auto mb-6" />
            <h2 className="text-4xl font-bold text-white mb-4">
              {i18n.language === 'fr'
                ? 'Prêt à transformer votre activité ?'
                : 'هل أنت مستعد لتحويل نشاطك؟'}
            </h2>
            <p className="text-xl text-purple-100 mb-8">
              {i18n.language === 'fr'
                ? 'Commencez gratuitement dès aujourd\'hui. Aucune carte bancaire requise.'
                : 'ابدأ مجانًا اليوم. لا حاجة لبطاقة ائتمان.'}
            </p>
            <Button
              variant="white"
              size="lg"
              onClick={() => navigate('/signup')}
              icon={ArrowRight}
            >
              {i18n.language === 'fr' ? 'Créer mon compte gratuit' : 'إنشاء حسابي المجاني'}
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse mb-4">
                <img 
                  src="/wDQuPs71Si2RFDQtRZr2LQ.jpg" 
                  alt="PlanifPro Logo" 
                  className="h-8 w-8 object-contain rounded-lg"
                />
                <span className="text-xl font-bold">PlanifPro</span>
              </div>
              <p className="text-gray-400">
                {i18n.language === 'fr'
                  ? 'La solution de gestion de rendez-vous pour les professionnels.'
                  : 'حل إدارة المواعيد للمحترفين.'}
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">
                {i18n.language === 'fr' ? 'Produit' : 'المنتج'}
              </h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Fonctionnalités' : 'الميزات'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Tarifs' : 'الأسعار'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Sécurité' : 'الأمان'}</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">
                {i18n.language === 'fr' ? 'Entreprise' : 'الشركة'}
              </h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'À propos' : 'حول'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Blog' : 'مدونة'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Contact' : 'اتصل'}</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">
                {i18n.language === 'fr' ? 'Support' : 'الدعم'}
              </h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Aide' : 'مساعدة'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'Documentation' : 'توثيق'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{i18n.language === 'fr' ? 'API' : 'واجهة برمجية'}</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2025 PlanifPro. {i18n.language === 'fr' ? 'Tous droits réservés.' : 'جميع الحقوق محفوظة.'}</p>
          </div>
        </div>
      </footer>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Home;

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Settings, 
  LogOut, 
  Sun,
  Moon,
  Globe,
  ChevronLeft,
  ChevronRight,
  List,
  Phone
} from 'lucide-react';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { t, i18n } = useTranslation();
  const { signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  

  const navItems = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/planning', label: t('nav.planning'), icon: Calendar },
    { path: '/clients', label: t('nav.clients'), icon: Users },
    { path: '/calls', label: 'Appels à faire', icon: Phone },
    { path: '/services', label: 'Services', icon: List },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  const toggleLanguage = () => {
    const newLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(newLang);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      // Force reload to clear any demo state and redirect to home
      window.location.href = '/';
    } catch (error) {
      console.error('Error signing out:', error);
      // Fallback: force redirect even if signOut fails
      window.location.href = '/';
    }
  };

  return (
    <div 
      className={`fixed left-0 top-0 h-screen bg-white dark:bg-gray-800 shadow-2xl transition-all duration-300 z-40 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <Calendar className="h-8 w-8 text-primary-500" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              PlanifPro
            </h1>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          ) : (
            <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-3 py-3 rounded-lg transition-all duration-200 group ${
                  active
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:text-primary-600 dark:hover:text-primary-400'
                }`}
              >
                <Icon className={`h-6 w-6 ${collapsed ? 'mx-auto' : 'mr-3'} transition-transform group-hover:scale-110`} />
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-3 space-y-2">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={`flex items-center w-full px-3 py-2 rounded-lg transition-all duration-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 group ${
            collapsed ? 'justify-center' : ''
          }`}
          title={theme === 'light' ? 'Mode sombre' : 'Mode clair'}
        >
          {theme === 'light' ? (
            <Moon className={`h-5 w-5 ${collapsed ? '' : 'mr-3'} transition-transform group-hover:scale-110`} />
          ) : (
            <Sun className={`h-5 w-5 ${collapsed ? '' : 'mr-3'} transition-transform group-hover:scale-110`} />
          )}
          {!collapsed && (
            <span className="font-medium">
              {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
            </span>
          )}
        </button>

        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className={`flex items-center w-full px-3 py-2 rounded-lg transition-all duration-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 group ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Changer de langue"
        >
          <Globe className={`h-5 w-5 ${collapsed ? '' : 'mr-3'} transition-transform group-hover:scale-110`} />
          {!collapsed && (
            <span className="font-medium">{i18n.language.toUpperCase()}</span>
          )}
        </button>

        {/* Logout */}
        <button
          onClick={handleSignOut}
          className={`flex items-center w-full px-3 py-2 rounded-lg transition-all duration-200 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 group ${
            collapsed ? 'justify-center' : ''
          }`}
          title={t('nav.logout')}
        >
          <LogOut className={`h-5 w-5 ${collapsed ? '' : 'mr-3'} transition-transform group-hover:scale-110`} />
          {!collapsed && (
            <span className="font-medium">{t('nav.logout')}</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

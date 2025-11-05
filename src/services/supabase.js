import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || '';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Demo mode helper
const isDemo = () => {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem('demo') === '1';
  } catch {
    return false;
  }
};

// Mock data for demo mode
const demoUser = { id: 'demo-user-1', email: 'demo@planifpro.app' };
const demoBusiness = { id: 1, name: 'Demo Business', user_id: 'demo-user-1' };
const demoEmployees = [
  { id: 1, name: 'Jean Dupont', role: 'employee', services: [1, 2] }, // Consultation, Diagnostic
  { id: 2, name: 'Sarah Martin', role: 'employee', services: [2, 3] }, // Diagnostic, Suivi
];
const demoServices = [
  { id: 1, name: 'Consultation', duration: 30, price: 30, active: true },
  { id: 2, name: 'Diagnostic', duration: 45, price: 45, active: true },
  { id: 3, name: 'Suivi', duration: 20, price: 20, active: true },
];
const demoClients = [
  { id: 1, name: 'Alice Bernard', phone: '0601020304', email: 'alice@example.com' },
  { id: 2, name: 'Karim El Yazid', phone: '0611223344', email: 'karim@example.com' },
  { id: 3, name: 'Lea Moreau', phone: '0655667788', email: 'lea@example.com' },
];
const todayISO = () => new Date().toISOString().split('T')[0];
const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};
const demoAppointments = [
  {
    id: 1,
    date: tomorrowISO(),
    time: '10:00',
    status: 'pending',
    send_reminder: true,
    employee_id: 1,
    client_id: 1,
    service_id: 1,
    clients: demoClients[0],
    employees: demoEmployees[0],
  },
  {
    id: 2,
    date: tomorrowISO(),
    time: '14:30',
    status: 'confirmed',
    send_reminder: true,
    employee_id: 2,
    client_id: 2,
    service_id: 2,
    clients: demoClients[1],
    employees: demoEmployees[1],
  },
  {
    id: 3,
    date: todayISO(),
    time: '16:00',
    status: 'pending',
    send_reminder: false,
    employee_id: 1,
    client_id: 3,
    service_id: 3,
    clients: demoClients[2],
    employees: demoEmployees[0],
  },
];

// Auth helpers
export const authService = {
  signIn: async (email, password) => {
    if (isDemo()) {
      return { data: { user: demoUser, session: null }, error: null };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  signOut: async () => {
    if (isDemo()) {
      try { window.localStorage.removeItem('demo'); } catch {}
      return { error: null };
    }
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  getCurrentUser: async () => {
    if (isDemo()) {
      return demoUser;
    }
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  onAuthStateChange: (callback) => {
    if (isDemo()) {
      // Minimal shim: immediately invoke with a fake session
      const unsub = { unsubscribe: () => {} };
      setTimeout(() => callback('SIGNED_IN', { user: demoUser }), 0);
      return { data: { subscription: unsub } };
    }
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Database helpers
export const dbService = {
  // Get current user's business
  getCurrentBusiness: async () => {
    if (isDemo()) {
      return { data: demoBusiness, error: null };
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('user_id', user.id)
      .single();
    return { data, error };
  },

  // Businesses
  getBusiness: async (userId) => {
    if (isDemo()) {
      return { data: demoBusiness, error: null };
    }
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  createBusiness: async (business) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('businesses').insert([business]).select();
    return { data, error };
  },

  updateBusiness: async (id, updates) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('businesses').update(updates).eq('id', id).select();
    return { data, error };
  },

  // Services
  getServices: async (businessId = null) => {
    if (isDemo()) {
      return { data: demoServices, error: null };
    }
    let query = supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('name', { ascending: true });
    
    if (businessId) {
      query = query.eq('business_id', businessId);
    }
    
    const { data, error } = await query;
    return { data, error };
  },

  createService: async (service) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('services').insert([service]).select();
    return { data, error };
  },

  updateService: async (id, updates) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('services').update(updates).eq('id', id).select();
    return { data, error };
  },

  deleteService: async (id) => {
    if (isDemo()) return { error: new Error('Demo mode: read-only') };
    const { error } = await supabase.from('services').delete().eq('id', id);
    return { error };
  },

  // Appointments
  getAppointments: async (filters = {}) => {
    if (isDemo()) {
      let data = [...demoAppointments];
      if (filters.date) data = data.filter(a => a.date === filters.date);
      if (filters.employeeId) data = data.filter(a => a.employee_id === filters.employeeId);
      data.sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
      return { data, error: null };
    }
    let query = supabase.from('appointments').select('*, clients(*), employees(*)');
    if (filters.date) {
      query = query.eq('date', filters.date);
    }
    if (filters.employeeId) {
      query = query.eq('employee_id', filters.employeeId);
    }
    const { data, error } = await query.order('date', { ascending: true });
    return { data, error };
  },

  createAppointment: async (appointment) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('appointments').insert([appointment]).select();
    return { data, error };
  },

  updateAppointment: async (id, updates) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('appointments').update(updates).eq('id', id).select();
    return { data, error };
  },

  deleteAppointment: async (id) => {
    if (isDemo()) return { error: new Error('Demo mode: read-only') };
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    return { error };
  },

  // Clients
  getClients: async (searchTerm = '') => {
    if (isDemo()) {
      const q = (searchTerm || '').toLowerCase();
      const data = demoClients.filter(c =>
        !q || c.name.toLowerCase().includes(q) || c.phone.includes(searchTerm)
      );
      return { data, error: null };
    }
    // Get current user's business
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: [], error: new Error('Not authenticated') };
    const { data: business } = await supabase
      .from('businesses')
      .select('id')
      .eq('user_id', user.id)
      .single();
    if (!business) return { data: [], error: null };
    let query = supabase
      .from('clients')
      .select('*')
      .eq('business_id', business.id);
    if (searchTerm) {
      query = query.or(`name.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`);
    }
    const { data, error } = await query.order('name', { ascending: true });
    return { data, error };
  },

  createClient: async (client) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    // Get current user's business
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    const { data: business } = await supabase
      .from('businesses')
      .select('id')
      .eq('user_id', user.id)
      .single();
    if (!business) return { data: null, error: new Error('No business found for user') };
    const clientWithBusiness = { ...client, business_id: business.id };
    const { data, error } = await supabase.from('clients').insert([clientWithBusiness]).select();
    return { data, error };
  },

  updateClient: async (id, updates) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('clients').update(updates).eq('id', id).select();
    return { data, error };
  },

  deleteClient: async (id) => {
    if (isDemo()) return { error: new Error('Demo mode: read-only') };
    const { error } = await supabase.from('clients').delete().eq('id', id);
    return { error };
  },

  // Employees
  getEmployees: async () => {
    if (isDemo()) {
      const data = [...demoEmployees].sort((a,b) => a.name.localeCompare(b.name));
      return { data, error: null };
    }
    const { data, error } = await supabase.from('employees').select('*').order('name', { ascending: true });
    return { data, error };
  },

  createEmployee: async (employee) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('employees').insert([employee]).select();
    return { data, error };
  },

  updateEmployee: async (id, updates) => {
    if (isDemo()) return { data: null, error: new Error('Demo mode: read-only') };
    const { data, error } = await supabase.from('employees').update(updates).eq('id', id).select();
    return { data, error };
  },

  deleteEmployee: async (id) => {
    if (isDemo()) return { error: new Error('Demo mode: read-only') };
    const { error } = await supabase.from('employees').delete().eq('id', id);
    return { error };
  },
};

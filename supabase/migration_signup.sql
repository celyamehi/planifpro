-- Migration pour ajouter les fonctionnalités d'inscription
-- À exécuter dans Supabase SQL Editor

-- 1. Créer la table businesses
CREATE TABLE IF NOT EXISTS businesses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    phone VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Créer la table services
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    duration INTEGER NOT NULL DEFAULT 60,
    price DECIMAL(10, 2),
    description TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Ajouter business_id à la table employees (si elle existe déjà)
ALTER TABLE employees ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES businesses(id) ON DELETE CASCADE;

-- 4. Créer les index
CREATE INDEX IF NOT EXISTS idx_businesses_user_id ON businesses(user_id);
CREATE INDEX IF NOT EXISTS idx_services_business_id ON services(business_id);
CREATE INDEX IF NOT EXISTS idx_employees_business_id ON employees(business_id);

-- 5. Créer les triggers pour updated_at
CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. Activer Row Level Security
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- 7. Créer les politiques RLS pour businesses
CREATE POLICY "Enable read access for own business" ON businesses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Enable insert for authenticated users" ON businesses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Enable update for own business" ON businesses
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Enable delete for own business" ON businesses
    FOR DELETE USING (auth.uid() = user_id);

-- 8. Créer les politiques RLS pour services
CREATE POLICY "Enable read access for authenticated users" ON services
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert for authenticated users" ON services
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users" ON services
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users" ON services
    FOR DELETE USING (auth.role() = 'authenticated');

-- 9. Données de test (optionnel)
-- Décommentez si vous voulez tester avec des données
/*
-- Créer un utilisateur de test (remplacez l'UUID par un vrai user_id de auth.users)
INSERT INTO businesses (user_id, name, sector, phone) VALUES
    ('00000000-0000-0000-0000-000000000000', 'Salon Test', 'beauty_salon', '+33 6 12 34 56 78');

-- Récupérer l'ID du business créé et l'utiliser pour les services
INSERT INTO services (business_id, name, duration, price) VALUES
    ((SELECT id FROM businesses WHERE name = 'Salon Test'), 'Coupe homme', 30, 25.00),
    ((SELECT id FROM businesses WHERE name = 'Salon Test'), 'Coupe femme', 45, 35.00);
*/

-- ========================================
-- SÉCURITÉ : Row Level Security (RLS)
-- Chaque utilisateur ne voit que ses propres données
-- ========================================

-- 1. BUSINESSES : L'utilisateur ne voit que son entreprise
DROP POLICY IF EXISTS "Enable read access for own business" ON businesses;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON businesses;
DROP POLICY IF EXISTS "Enable update for own business" ON businesses;
DROP POLICY IF EXISTS "Enable delete for own business" ON businesses;

CREATE POLICY "Users can view their own business"
    ON businesses FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own business"
    ON businesses FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own business"
    ON businesses FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own business"
    ON businesses FOR DELETE
    USING (auth.uid() = user_id);

-- 2. SERVICES : L'utilisateur ne voit que les services de son entreprise
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON services;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON services;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON services;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON services;

CREATE POLICY "Users can view services of their business"
    ON services FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert services for their business"
    ON services FOR INSERT
    WITH CHECK (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update services of their business"
    ON services FOR UPDATE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete services of their business"
    ON services FOR DELETE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

-- 3. EMPLOYEES : L'utilisateur ne voit que les employés de son entreprise
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON employees;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON employees;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON employees;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON employees;

CREATE POLICY "Users can view employees of their business"
    ON employees FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert employees for their business"
    ON employees FOR INSERT
    WITH CHECK (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update employees of their business"
    ON employees FOR UPDATE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete employees of their business"
    ON employees FOR DELETE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

-- 4. CLIENTS : L'utilisateur ne voit que les clients de son entreprise
-- Ajouter business_id à la table clients si pas déjà fait
ALTER TABLE clients ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES businesses(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_clients_business_id ON clients(business_id);

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON clients;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON clients;

CREATE POLICY "Users can view clients of their business"
    ON clients FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert clients for their business"
    ON clients FOR INSERT
    WITH CHECK (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update clients of their business"
    ON clients FOR UPDATE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete clients of their business"
    ON clients FOR DELETE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

-- 5. APPOINTMENTS : L'utilisateur ne voit que les rendez-vous de son entreprise
-- Ajouter business_id à la table appointments si pas déjà fait
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES businesses(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_appointments_business_id ON appointments(business_id);

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON appointments;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON appointments;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON appointments;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON appointments;

CREATE POLICY "Users can view appointments of their business"
    ON appointments FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert appointments for their business"
    ON appointments FOR INSERT
    WITH CHECK (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update appointments of their business"
    ON appointments FOR UPDATE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete appointments of their business"
    ON appointments FOR DELETE
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );

-- 6. NOTIFICATIONS : L'utilisateur ne voit que ses propres notifications
-- Ajouter user_id à la table notifications si pas déjà fait
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON notifications;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON notifications;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON notifications;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON notifications;

CREATE POLICY "Users can view their own notifications"
    ON notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own notifications"
    ON notifications FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
    ON notifications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications"
    ON notifications FOR DELETE
    USING (auth.uid() = user_id);

-- ========================================
-- VÉRIFICATION
-- ========================================

-- Pour vérifier que les politiques sont actives :
-- SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
-- FROM pg_policies 
-- WHERE schemaname = 'public';

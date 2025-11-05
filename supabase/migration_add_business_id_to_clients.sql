-- Migration: Ajouter business_id à la table clients
-- Date: 2025-10-16
-- Description: Ajoute la colonne business_id manquante à la table clients pour supporter les politiques RLS

-- 1. Ajouter la colonne business_id à la table clients
ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES businesses(id) ON DELETE CASCADE;

-- 2. Créer un index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_clients_business_id ON clients(business_id);

-- 3. Mettre à jour les clients existants (si vous avez un seul business pour le moment)
-- Cette requête assigne tous les clients existants au premier business trouvé
-- Ajustez selon vos besoins
UPDATE clients 
SET business_id = (SELECT id FROM businesses LIMIT 1)
WHERE business_id IS NULL;

-- 4. Rendre la colonne obligatoire après avoir assigné les valeurs
-- Décommentez cette ligne si vous voulez rendre business_id obligatoire
-- ALTER TABLE clients ALTER COLUMN business_id SET NOT NULL;

-- INSTRUCTIONS:
-- 1. Exécutez ce script dans Supabase SQL Editor
-- 2. Vérifiez que tous les clients ont un business_id assigné
-- 3. Si nécessaire, décommentez la dernière ligne pour rendre business_id obligatoire

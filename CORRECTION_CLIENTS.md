# Correction du problème d'ajout de clients

## Problème identifié

Lors de l'ajout d'un client, l'erreur suivante se produisait :
```
POST https://sliaarhdspyydaypvhjq.supabase.co/rest/v1/clients?columns="name","phone","email","notes"&select=*
```

**Cause racine** : La table `clients` manquait la colonne `business_id` requise par les politiques RLS (Row Level Security) définies dans `supabase/rls_security.sql`.

## Solution appliquée

### 1. Migration de base de données

Exécutez le script suivant dans **Supabase SQL Editor** :

```sql
-- Fichier: supabase/migration_add_business_id_to_clients.sql
```

Ce script :
- ✅ Ajoute la colonne `business_id` à la table `clients`
- ✅ Crée un index pour améliorer les performances
- ✅ Assigne les clients existants à un business (si applicable)

### 2. Modifications du code

**Fichier modifié** : `src/services/supabase.js`

#### `createClient()`
- Récupère automatiquement le `business_id` de l'utilisateur connecté
- Ajoute le `business_id` aux données du client avant l'insertion

#### `getClients()`
- Filtre les clients par `business_id` de l'utilisateur connecté
- Assure que chaque utilisateur ne voit que ses propres clients

### 3. Schéma mis à jour

**Fichier modifié** : `supabase/schema.sql`

La table `clients` inclut maintenant :
```sql
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,  -- ✅ AJOUTÉ
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    notes TEXT,
    total_appointments INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Instructions pour appliquer la correction

### Étape 1 : Migration Supabase
1. Connectez-vous à votre projet Supabase
2. Allez dans **SQL Editor**
3. Copiez et exécutez le contenu de `supabase/migration_add_business_id_to_clients.sql`
4. Vérifiez que la migration s'est bien exécutée

### Étape 2 : Redémarrage de l'application
Le code a déjà été mis à jour. Si le serveur de développement est en cours d'exécution, il devrait se recharger automatiquement.

Si ce n'est pas le cas :
```bash
npm start
```

### Étape 3 : Test
1. Connectez-vous à l'application
2. Allez dans la section **Clients**
3. Cliquez sur **Ajouter un client**
4. Remplissez le formulaire et enregistrez
5. ✅ Le client devrait maintenant être créé avec succès

## Vérification

Pour vérifier que tout fonctionne :

1. **Dans Supabase** :
   - Allez dans **Table Editor** > **clients**
   - Vérifiez que la colonne `business_id` existe
   - Vérifiez que les nouveaux clients ont un `business_id` assigné

2. **Dans l'application** :
   - Ouvrez la console du navigateur (F12)
   - Ajoutez un client
   - Vérifiez qu'il n'y a plus d'erreur
   - Le client devrait apparaître dans la liste

## Politiques RLS concernées

Les politiques suivantes dans `supabase/rls_security.sql` nécessitent `business_id` :

```sql
CREATE POLICY "Users can insert clients for their business"
    ON clients FOR INSERT
    WITH CHECK (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );
```

Ces politiques garantissent que :
- ✅ Les utilisateurs ne peuvent créer des clients que pour leur propre business
- ✅ Les utilisateurs ne voient que les clients de leur business
- ✅ Isolation complète des données entre différents businesses

## Notes importantes

⚠️ **Avant de déployer en production** :
- Assurez-vous que tous les clients existants ont un `business_id` assigné
- Testez l'ajout, la modification et la suppression de clients
- Vérifiez que les politiques RLS fonctionnent correctement

✅ **Avantages de cette correction** :
- Multi-tenant : Chaque business a ses propres clients
- Sécurité renforcée via RLS
- Meilleure organisation des données
- Conformité avec l'architecture de l'application

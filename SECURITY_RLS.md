# 🔐 Sécurité et isolation des données - Row Level Security (RLS)

## Principe de sécurité

**Chaque utilisateur ne voit QUE ses propres données et celles de son entreprise.**

### Architecture de sécurité

```
Utilisateur A (user_id: xxx-aaa)
└── Entreprise A (business_id: 111)
    ├── Clients de A
    ├── Employés de A
    ├── Services de A
    └── Rendez-vous de A

Utilisateur B (user_id: xxx-bbb)
└── Entreprise B (business_id: 222)
    ├── Clients de B
    ├── Employés de B
    ├── Services de B
    └── Rendez-vous de B
```

**❌ L'utilisateur A ne peut PAS voir les données de l'utilisateur B**
**✅ Chaque utilisateur est isolé dans son propre espace**

## 🗄️ Structure de la base de données

### Hiérarchie des données

1. **auth.users** (Supabase Auth)
   - Gère l'authentification
   - Chaque utilisateur a un `user_id` unique

2. **businesses** (Entreprises)
   - Lié à `auth.users` via `user_id`
   - Chaque utilisateur a UNE entreprise
   - `business_id` est la clé pour isoler les données

3. **Toutes les autres tables**
   - Contiennent `business_id`
   - Filtrées automatiquement par RLS

### Tables avec business_id

```sql
✅ businesses    → user_id (lié à auth.users)
✅ services      → business_id
✅ employees     → business_id
✅ clients       → business_id
✅ appointments  → business_id
✅ notifications → user_id
```

## 🛡️ Row Level Security (RLS)

### Qu'est-ce que RLS ?

Row Level Security est une fonctionnalité de PostgreSQL/Supabase qui filtre automatiquement les données au niveau des lignes (rows) selon des politiques définies.

### Comment ça fonctionne ?

1. **Activation de RLS** sur chaque table
2. **Création de politiques** qui définissent qui peut voir quoi
3. **Application automatique** à chaque requête

### Exemple concret

```sql
-- Sans RLS (DANGEREUX ❌)
SELECT * FROM clients;
-- Retourne TOUS les clients de TOUS les utilisateurs

-- Avec RLS (SÉCURISÉ ✅)
SELECT * FROM clients;
-- Retourne SEULEMENT les clients de MON entreprise
```

## 📋 Politiques RLS implémentées

### 1. Businesses (Entreprises)

```sql
-- L'utilisateur ne voit que SON entreprise
CREATE POLICY "Users can view their own business"
    ON businesses FOR SELECT
    USING (auth.uid() = user_id);
```

**Résultat** : Chaque utilisateur voit uniquement l'entreprise qu'il a créée.

### 2. Services

```sql
-- L'utilisateur ne voit que les services de SON entreprise
CREATE POLICY "Users can view services of their business"
    ON services FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );
```

**Résultat** : Les services sont filtrés par `business_id`.

### 3. Employees (Employés)

```sql
-- L'utilisateur ne voit que les employés de SON entreprise
CREATE POLICY "Users can view employees of their business"
    ON employees FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );
```

**Résultat** : Impossible de voir les employés d'une autre entreprise.

### 4. Clients

```sql
-- L'utilisateur ne voit que les clients de SON entreprise
CREATE POLICY "Users can view clients of their business"
    ON clients FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );
```

**Résultat** : Chaque entreprise a sa propre base de clients.

### 5. Appointments (Rendez-vous)

```sql
-- L'utilisateur ne voit que les rendez-vous de SON entreprise
CREATE POLICY "Users can view appointments of their business"
    ON appointments FOR SELECT
    USING (
        business_id IN (
            SELECT id FROM businesses WHERE user_id = auth.uid()
        )
    );
```

**Résultat** : Les rendez-vous sont complètement isolés par entreprise.

## 🔧 Mise en place

### 1. Exécuter le script de sécurité

```bash
# Dans Supabase SQL Editor
# Exécutez le fichier : supabase/rls_security.sql
```

Ce script va :
1. ✅ Ajouter `business_id` aux tables manquantes
2. ✅ Créer les index pour les performances
3. ✅ Supprimer les anciennes politiques
4. ✅ Créer les nouvelles politiques sécurisées

### 2. Vérifier que RLS est actif

```sql
-- Vérifier les politiques
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE schemaname = 'public';
```

Vous devriez voir toutes les politiques listées.

### 3. Tester l'isolation

#### Test 1 : Créer deux comptes

1. Créez un compte A : `usera@test.com`
2. Créez un compte B : `userb@test.com`
3. Ajoutez des clients pour chaque compte

#### Test 2 : Vérifier l'isolation

```sql
-- Connecté en tant que User A
SELECT * FROM clients;
-- Retourne SEULEMENT les clients de l'entreprise A

-- Connecté en tant que User B
SELECT * FROM clients;
-- Retourne SEULEMENT les clients de l'entreprise B
```

## 🎯 BusinessContext

### Qu'est-ce que c'est ?

Un Context React qui stocke les informations de l'entreprise de l'utilisateur connecté.

### Utilisation dans le code

```javascript
import { useBusiness } from '../contexts/BusinessContext';

function MyComponent() {
  const { business, businessId } = useBusiness();
  
  // businessId est automatiquement disponible
  // Utilisez-le pour filtrer les données
}
```

### Avantages

- ✅ `businessId` disponible partout dans l'app
- ✅ Chargé automatiquement à la connexion
- ✅ Mis à jour automatiquement
- ✅ Pas besoin de le passer en props

## 🔍 Vérification de sécurité

### Checklist de sécurité

- [x] RLS activé sur toutes les tables
- [x] Politiques créées pour SELECT, INSERT, UPDATE, DELETE
- [x] `business_id` ajouté à toutes les tables nécessaires
- [x] Index créés pour les performances
- [x] BusinessContext implémenté
- [x] Tous les appels API incluent `business_id`

### Tests de sécurité

#### Test 1 : Tentative d'accès direct

```sql
-- Essayer d'accéder aux données d'une autre entreprise
SELECT * FROM clients WHERE business_id = 'autre-business-id';
-- Résultat : 0 lignes (bloqué par RLS)
```

#### Test 2 : Tentative d'insertion

```sql
-- Essayer d'insérer un client pour une autre entreprise
INSERT INTO clients (business_id, name, phone) 
VALUES ('autre-business-id', 'Hacker', '0000');
-- Résultat : Erreur (bloqué par RLS)
```

#### Test 3 : Via l'application

1. Connectez-vous avec le compte A
2. Ajoutez des clients
3. Déconnectez-vous
4. Connectez-vous avec le compte B
5. Vérifiez que vous ne voyez PAS les clients de A

## 🚨 Problèmes courants

### Problème 1 : "permission denied for table"

**Cause** : RLS est actif mais aucune politique n'existe
**Solution** : Exécutez `rls_security.sql`

### Problème 2 : "business_id cannot be null"

**Cause** : Le `business_id` n'est pas fourni lors de la création
**Solution** : Vérifiez que `businessId` est bien passé dans les appels API

### Problème 3 : Aucune donnée ne s'affiche

**Cause** : L'utilisateur n'a pas d'entreprise associée
**Solution** : Vérifiez que l'inscription a bien créé une entreprise

### Problème 4 : Je vois les données d'autres utilisateurs

**Cause** : RLS n'est pas actif ou les politiques sont incorrectes
**Solution** : 
1. Vérifiez que RLS est activé : `ALTER TABLE xxx ENABLE ROW LEVEL SECURITY;`
2. Vérifiez les politiques avec la requête de vérification

## 📊 Performance

### Index créés

```sql
CREATE INDEX idx_businesses_user_id ON businesses(user_id);
CREATE INDEX idx_services_business_id ON services(business_id);
CREATE INDEX idx_employees_business_id ON employees(business_id);
CREATE INDEX idx_clients_business_id ON clients(business_id);
CREATE INDEX idx_appointments_business_id ON appointments(business_id);
```

Ces index assurent que les requêtes filtrées par `business_id` restent rapides même avec beaucoup de données.

## ✅ Résultat final

### Avant (DANGEREUX ❌)

```
Base de données unique
├── Tous les clients mélangés
├── Tous les rendez-vous mélangés
└── Aucune isolation
```

### Après (SÉCURISÉ ✅)

```
Base de données avec RLS
├── Entreprise A
│   ├── Clients A (isolés)
│   ├── Rendez-vous A (isolés)
│   └── Employés A (isolés)
├── Entreprise B
│   ├── Clients B (isolés)
│   ├── Rendez-vous B (isolés)
│   └── Employés B (isolés)
└── Isolation automatique par RLS
```

## 🎉 Conclusion

Avec Row Level Security :
- ✅ **Sécurité maximale** : Impossible de voir les données d'autres utilisateurs
- ✅ **Automatique** : Pas besoin de filtrer manuellement dans le code
- ✅ **Performant** : Index optimisés pour les requêtes
- ✅ **Simple** : Le code reste propre et lisible

**Votre application est maintenant sécurisée au niveau entreprise ! 🔐**

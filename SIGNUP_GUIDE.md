# Guide d'inscription PlanifPro

## 🎉 Nouvelle fonctionnalité : Inscription complète

L'application dispose maintenant d'un système d'inscription complet en 3 étapes qui permet aux utilisateurs de configurer leur entreprise selon leur secteur d'activité.

## 📋 Processus d'inscription

### Étape 1 : Informations du compte
- **Nom complet** : Le nom de l'utilisateur
- **Email** : Adresse email (servira d'identifiant)
- **Mot de passe** : Minimum 6 caractères
- **Confirmation du mot de passe**

### Étape 2 : Informations de l'entreprise
- **Nom de l'entreprise** : Le nom commercial
- **Téléphone** : Numéro de contact (optionnel)
- **Adresse** : Adresse physique (optionnel)
- **Secteur d'activité** : Choix parmi 8 secteurs prédéfinis

#### Secteurs disponibles :

1. **🏥 Cabinet médical**
   - Consultation générale (30 min)
   - Consultation spécialisée (45 min)
   - Suivi médical (20 min)

2. **💇 Salon de coiffure**
   - Coupe homme (30 min)
   - Coupe femme (45 min)
   - Coloration (90 min)
   - Brushing (30 min)

3. **💅 Onglerie**
   - Manucure (45 min)
   - Pédicure (60 min)
   - Pose vernis semi-permanent (60 min)
   - Pose ongles en gel (90 min)

4. **🧖 Centre de bien-être / Spa**
   - Massage relaxant (60 min)
   - Massage thérapeutique (90 min)
   - Soin du visage (60 min)
   - Hammam (45 min)

5. **🔧 Garage automobile**
   - Vidange (30 min)
   - Révision complète (120 min)
   - Diagnostic (45 min)
   - Changement pneus (60 min)

6. **🦷 Cabinet dentaire**
   - Consultation (30 min)
   - Détartrage (45 min)
   - Soin dentaire (60 min)
   - Extraction (30 min)

7. **💪 Salle de sport / Coaching**
   - Séance coaching individuel (60 min)
   - Séance groupe (45 min)
   - Évaluation physique (30 min)

8. **📋 Autre**
   - Aucun service prédéfini
   - L'utilisateur crée ses propres services

### Étape 3 : Configuration des services
- **Services prédéfinis** : Chargés automatiquement selon le secteur choisi
- **Personnalisation** :
  - Supprimer des services non nécessaires
  - Ajouter de nouveaux services
  - Définir la durée de chaque service (en minutes)
  - Définir le prix (optionnel)

## 🗄️ Structure de la base de données

### Nouvelles tables créées :

#### 1. `businesses` (Entreprises)
```sql
- id (UUID)
- user_id (UUID) → Lié au compte utilisateur
- name (VARCHAR) → Nom de l'entreprise
- sector (VARCHAR) → Secteur d'activité
- phone (VARCHAR) → Téléphone
- address (TEXT) → Adresse
- created_at, updated_at
```

#### 2. `services` (Services)
```sql
- id (UUID)
- business_id (UUID) → Lié à l'entreprise
- name (VARCHAR) → Nom du service
- duration (INTEGER) → Durée en minutes
- price (DECIMAL) → Prix (optionnel)
- description (TEXT) → Description
- active (BOOLEAN) → Service actif ou non
- created_at, updated_at
```

#### 3. `employees` (Mise à jour)
```sql
- business_id (UUID) → Ajouté pour lier à l'entreprise
```

## 🔄 Flux d'inscription

1. **Création du compte utilisateur** dans Supabase Auth
2. **Création de l'entreprise** dans la table `businesses`
3. **Création des services** dans la table `services`
4. **Création de l'employé principal** (le propriétaire) dans `employees`
5. **Email de confirmation** envoyé automatiquement par Supabase

## 🚀 Utilisation

### Pour tester l'inscription :

1. Ouvrez l'application : http://localhost:3000
2. Cliquez sur "Sign Up" sur la page d'accueil
3. Remplissez les 3 étapes
4. Cliquez sur "Créer mon compte"
5. Vérifiez votre email pour confirmer le compte
6. Connectez-vous avec vos identifiants

### Après l'inscription :

- L'utilisateur est automatiquement créé comme employé admin
- Les services sont disponibles pour la prise de rendez-vous
- Le calendrier utilise les durées définies pour chaque service
- L'utilisateur peut ajouter d'autres employés dans les paramètres

## 📝 Mise à jour du schéma SQL

**IMPORTANT** : Vous devez exécuter le nouveau script SQL dans Supabase pour créer les nouvelles tables.

### Étapes :

1. Allez sur https://supabase.com
2. Connectez-vous à votre projet
3. Allez dans "SQL Editor"
4. **SUPPRIMEZ** l'ancien schéma (si vous avez des données de test) :
```sql
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
```

5. Copiez et exécutez le contenu complet du fichier `supabase/schema.sql`

## ✅ Vérifications

### Vérifier que les tables sont créées :

```sql
-- Vérifier les entreprises
SELECT * FROM businesses;

-- Vérifier les services
SELECT * FROM services;

-- Vérifier les employés
SELECT * FROM employees;
```

### Tester l'inscription :

1. Créez un compte de test
2. Vérifiez dans Supabase :
   - Table `auth.users` → Votre utilisateur
   - Table `businesses` → Votre entreprise
   - Table `services` → Vos services
   - Table `employees` → Vous en tant qu'admin

## 🎨 Personnalisation

### Ajouter un nouveau secteur :

Modifiez le fichier `src/pages/SignUp.js` et ajoutez un nouvel objet dans le tableau `sectors` :

```javascript
{
  id: 'votre_secteur',
  name: 'Nom du secteur',
  icon: '🎯',
  defaultServices: [
    { name: 'Service 1', duration: 60 },
    { name: 'Service 2', duration: 45 },
  ]
}
```

### Modifier les services prédéfinis :

Dans le même fichier, modifiez le tableau `defaultServices` du secteur concerné.

## 🔐 Sécurité

- Les mots de passe sont hashés par Supabase Auth
- Row Level Security (RLS) activé sur toutes les tables
- Chaque utilisateur ne peut voir que ses propres données
- Email de confirmation obligatoire

## 🐛 Dépannage

### Erreur : "relation businesses does not exist"
➡️ Le nouveau schéma SQL n'a pas été exécuté. Suivez les étapes de mise à jour du schéma.

### Erreur : "duplicate key value violates unique constraint"
➡️ L'email existe déjà. Utilisez un autre email ou réinitialisez le mot de passe.

### L'email de confirmation n'arrive pas
➡️ Vérifiez vos spams. Dans Supabase, allez dans Authentication > Email Templates pour personnaliser les emails.

### Les services ne s'affichent pas
➡️ Vérifiez que `business_id` est bien renseigné dans la table `services`.

## 📱 Prochaines étapes

Après l'inscription, l'utilisateur peut :
- ✅ Créer des rendez-vous avec les services configurés
- ✅ Ajouter des clients
- ✅ Ajouter d'autres employés
- ✅ Gérer son planning
- ✅ Modifier ses services dans les paramètres (à implémenter)

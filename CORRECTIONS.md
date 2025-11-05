# Corrections apportées à PlanifPro

## Problèmes identifiés et résolus

### 1. ❌ Problème : Les rendez-vous ne s'enregistrent pas

**Cause** : 
- Manque de gestion d'erreurs
- Pas de retour visuel à l'utilisateur

**Solution** :
- ✅ Ajout de `console.log` pour déboguer
- ✅ Ajout d'alertes pour confirmer la création
- ✅ Gestion des erreurs avec messages explicites
- ✅ Ajout du champ `phone` et `send_reminder` lors de la création

### 2. ❌ Problème : Seulement 6 créneaux horaires affichés

**Cause** :
```javascript
{timeSlots.slice(0, 6).map((slot, i) => ( // ❌ Limite à 6
```

**Solution** :
```javascript
{timeSlots.map((slot, i) => ( // ✅ Affiche TOUS les créneaux
```
- ✅ Suppression de `.slice(0, 6)`
- ✅ Ajout d'un scroll avec `max-h-64 overflow-y-auto`
- ✅ Affiche maintenant 18 créneaux (9h-18h par intervalles de 30 min)

### 3. ❌ Problème : Table "professionals" inexistante

**Cause** :
- Le code utilisait une variable `professionals` en dur
- La base de données a une table `employees`, pas `professionals`

**Solution** :
- ✅ Remplacement de `professionals` par `employees`
- ✅ Chargement des employés depuis Supabase avec `loadEmployees()`
- ✅ Affichage des employés réels de la base de données
- ✅ Message si aucun employé n'est disponible

## Comment ajouter des employés

### Option 1 : Via Supabase (Recommandé)

1. Allez sur https://supabase.com
2. Connectez-vous à votre projet
3. Allez dans "SQL Editor"
4. Exécutez cette requête :

```sql
INSERT INTO employees (name, email, role) VALUES
    ('Sarah Martin', 'sarah@planifpro.com', 'employee'),
    ('Ahmed Karim', 'ahmed@planifpro.com', 'employee'),
    ('Leila Benali', 'leila@planifpro.com', 'employee');
```

### Option 2 : Via l'application (Page Paramètres)

1. Connectez-vous à l'application
2. Allez dans "Paramètres"
3. Section "Gestion des employés"
4. Cliquez sur "Ajouter un employé"
5. Remplissez le formulaire

## Vérification que tout fonctionne

### 1. Vérifier les employés dans Supabase

```sql
SELECT * FROM employees;
```

Vous devriez voir au moins 2 employés (ceux ajoutés par le script initial).

### 2. Vérifier les clients dans Supabase

```sql
SELECT * FROM clients;
```

Vous devriez voir au moins 2 clients (Marie Dupont et Jean Martin).

### 3. Tester la création d'un rendez-vous

1. Ouvrez l'application
2. Cliquez sur le bouton "+" pour créer un rendez-vous
3. **Étape 1** : Sélectionnez un client (vous devriez voir Marie Dupont et Jean Martin)
4. **Étape 2** : Sélectionnez un service (Haircut & Style, etc.)
5. **Étape 3** : Sélectionnez une date et une heure (vous devriez voir TOUS les créneaux de 9h à 18h)
6. **Étape 4** : Sélectionnez un employé (vous devriez voir les employés de votre base de données)
7. Cliquez sur "Confirmer le rendez-vous"
8. Vous devriez voir une alerte "Rendez-vous créé avec succès!"

### 4. Vérifier dans Supabase

```sql
SELECT * FROM appointments;
```

Vous devriez voir votre nouveau rendez-vous.

## Logs de débogage

Ouvrez la console du navigateur (F12) pour voir les logs :
- `Creating appointment with data:` - Données envoyées
- `Appointment created successfully:` - Confirmation de création
- Ou messages d'erreur si quelque chose ne va pas

## Prochaines étapes

1. ✅ Exécuter le script SQL complet dans Supabase
2. ✅ Ajouter des employés via SQL ou l'interface
3. ✅ Tester la création de rendez-vous
4. ✅ Vérifier que les rendez-vous apparaissent dans le planning

## En cas de problème

### Erreur : "relation employees does not exist"
➡️ Le script SQL n'a pas été exécuté. Allez dans Supabase SQL Editor et exécutez `schema.sql`

### Erreur : "Aucun employé disponible"
➡️ Ajoutez des employés via SQL ou la page Paramètres

### Erreur : "permission denied for table appointments"
➡️ Vérifiez que vous êtes bien connecté et que les Row Level Security policies sont actives

### Les rendez-vous ne s'affichent pas
➡️ Vérifiez dans Supabase Table Editor > appointments que les données sont bien là

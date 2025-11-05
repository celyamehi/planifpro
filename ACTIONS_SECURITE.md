# 🔐 Actions à faire pour activer la sécurité RLS

## ⚠️ IMPORTANT : À faire MAINTENANT

### 1. Exécuter le script de sécurité dans Supabase

1. Allez sur https://supabase.com
2. Connectez-vous à votre projet
3. Allez dans **SQL Editor**
4. Cliquez sur **New query**
5. Copiez et collez le contenu du fichier : `supabase/rls_security.sql`
6. Cliquez sur **Run** (ou F5)

### 2. Vérifier que tout fonctionne

```sql
-- Exécutez cette requête pour vérifier les politiques
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename;
```

Vous devriez voir des politiques pour :
- businesses (4 politiques)
- services (4 politiques)
- employees (4 politiques)
- clients (4 politiques)
- appointments (4 politiques)
- notifications (4 politiques)

### 3. Recharger l'application

```bash
# L'application devrait déjà tourner
# Rechargez simplement la page dans le navigateur (F5)
```

## ✅ Ce qui a été modifié

### Fichiers créés

1. **`supabase/rls_security.sql`** - Script de sécurité complet
2. **`src/contexts/BusinessContext.js`** - Context pour gérer l'entreprise
3. **`SECURITY_RLS.md`** - Documentation complète
4. **`ACTIONS_SECURITE.md`** - Ce fichier

### Fichiers modifiés

1. **`src/App.js`** - Ajout du BusinessProvider
2. **`src/pages/NewAppointment.js`** - Utilise businessId
3. **`src/services/supabase.js`** - Ajout de getCurrentBusiness()
4. **`src/pages/Login.js`** - Nouveau background

## 🎯 Résultat attendu

### Avant (PROBLÈME ❌)

- Tous les utilisateurs voient les données de tout le monde
- Pas d'isolation
- Risque de sécurité majeur

### Après (SÉCURISÉ ✅)

- Chaque utilisateur voit SEULEMENT ses données
- Isolation automatique par entreprise
- Impossible d'accéder aux données d'autres utilisateurs

## 🧪 Comment tester

### Test 1 : Créer deux comptes

1. **Compte A** :
   - Email : `usera@test.com`
   - Mot de passe : `Test123456!`
   - Entreprise : Salon A
   - Ajouter 2-3 clients

2. **Compte B** :
   - Email : `userb@test.com`
   - Mot de passe : `Test123456!`
   - Entreprise : Salon B
   - Ajouter 2-3 clients

### Test 2 : Vérifier l'isolation

1. Connectez-vous avec le compte A
2. Notez les clients visibles
3. Déconnectez-vous
4. Connectez-vous avec le compte B
5. **Vérifiez** : Vous ne devez PAS voir les clients de A

### Test 3 : Vérifier dans Supabase

```sql
-- Voir tous les clients (en tant qu'admin Supabase)
SELECT name, business_id FROM clients;

-- Vous devriez voir :
-- Client A1 | business-id-A
-- Client A2 | business-id-A
-- Client B1 | business-id-B
-- Client B2 | business-id-B
```

## 🚨 En cas de problème

### Erreur : "permission denied"

**Solution** : Exécutez le script `rls_security.sql`

### Erreur : "business_id cannot be null"

**Solution** : 
1. Vérifiez que vous êtes bien connecté
2. Vérifiez que votre compte a une entreprise :
```sql
SELECT * FROM businesses WHERE user_id = auth.uid();
```

### Je ne vois aucune donnée

**Solution** :
1. Vérifiez que RLS est actif :
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```
2. Toutes les tables doivent avoir `rowsecurity = true`

### Les données ne se filtrent pas

**Solution** :
1. Supprimez le cache du navigateur
2. Déconnectez-vous et reconnectez-vous
3. Vérifiez les logs de la console (F12)

## 📞 Support

Si vous rencontrez des problèmes :

1. Ouvrez la console du navigateur (F12)
2. Regardez les erreurs
3. Vérifiez les logs dans Supabase Dashboard > Logs
4. Consultez `SECURITY_RLS.md` pour plus de détails

## 🎉 C'est fait !

Une fois le script exécuté :
- ✅ Votre application est sécurisée
- ✅ Chaque utilisateur est isolé
- ✅ Les données sont protégées
- ✅ Vous pouvez utiliser l'application en production

**Félicitations ! Votre application PlanifPro est maintenant sécurisée ! 🔐**

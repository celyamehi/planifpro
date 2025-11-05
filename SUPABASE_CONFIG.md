# Configuration Supabase pour PlanifPro

## Données de connexion

- **URL du projet** : https://sliaarhdspyydaypvhjq.supabase.co
- **Clé API** : eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsaWFhcmhkc3B5eWRheXB2aGpxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NjY0MzAsImV4cCI6MjA3NTQ0MjQzMH0.T_5G6sDwSp-MKjOFdNUDj65voAJAt6RDfgdZf7sHeXY

## Instructions pour utiliser ces données

1. **Option 1** : Renommer le fichier `.env.development` en `.env.local`
   ```bash
   mv .env.development .env.local
   ```

2. **Option 2** : Utiliser directement le fichier `.env.development`
   ```bash
   npm start -- --env-file=.env.development
   ```

3. **Option 3** : Copier manuellement ces données dans un fichier `.env.local`
   ```
   REACT_APP_SUPABASE_URL=https://sliaarhdspyydaypvhjq.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsaWFhcmhkc3B5eWRheXB2aGpxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NjY0MzAsImV4cCI6MjA3NTQ0MjQzMH0.T_5G6sDwSp-MKjOFdNUDj65voAJAt6RDfgdZf7sHeXY
   ```

## Étapes suivantes

1. Exécuter le script SQL dans Supabase
   - Connectez-vous à votre projet Supabase
   - Allez dans "SQL Editor"
   - Copiez et exécutez le contenu du fichier `supabase/schema.sql`

2. Créer un utilisateur de test
   - Allez dans "Authentication" > "Users"
   - Cliquez sur "Add User"
   - Email : `test@planifpro.com`
   - Mot de passe : `Test123456!`

3. Lancer l'application
   ```bash
   npm start
   ```

4. Se connecter avec l'utilisateur de test
   - Email : `test@planifpro.com`
   - Mot de passe : `Test123456!`

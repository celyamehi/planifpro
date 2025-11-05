# Guide d'installation PlanifPro

## Prérequis

- Node.js 16+ et npm
- Compte Supabase (gratuit)
- Navigateur moderne (Chrome, Firefox, Safari, Edge)

## Étape 1 : Installation des dépendances

```bash
cd Planipro
npm install
```

## Étape 2 : Configuration Supabase

### 2.1 Créer un projet Supabase

1. Allez sur [https://supabase.com](https://supabase.com)
2. Créez un compte ou connectez-vous
3. Créez un nouveau projet
4. Notez votre **URL du projet** et votre **clé API anon**

### 2.2 Créer la base de données

1. Dans votre projet Supabase, allez dans **SQL Editor**
2. Copiez le contenu du fichier `supabase/schema.sql`
3. Exécutez le script SQL
4. Vérifiez que les tables ont été créées dans **Table Editor**

### 2.3 Configurer l'authentification

1. Allez dans **Authentication** > **Providers**
2. Activez **Email** provider
3. Créez un utilisateur de test :
   - Allez dans **Authentication** > **Users**
   - Cliquez sur **Add user**
   - Email : `test@planifpro.com`
   - Mot de passe : `Test123456!`

## Étape 3 : Configuration de l'application

### 3.1 Créer le fichier .env.local

```bash
cp .env.example .env.local
```

### 3.2 Modifier .env.local

Ouvrez `.env.local` et ajoutez vos clés Supabase :

```env
REACT_APP_SUPABASE_URL=https://votre-projet.supabase.co
REACT_APP_SUPABASE_ANON_KEY=votre-cle-anon-publique
```

## Étape 4 : Lancer l'application

```bash
npm start
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## Étape 5 : Connexion

Utilisez les identifiants créés à l'étape 2.3 :
- Email : `test@planifpro.com`
- Mot de passe : `Test123456!`

## Fonctionnalités disponibles

✅ **Tableau de bord** - Vue d'ensemble des rendez-vous du jour
✅ **Planning** - Calendrier complet avec vues jour/semaine/mois
✅ **Clients** - Gestion complète des clients
✅ **Paramètres** - Configuration de l'application
✅ **Notifications** - Système de notifications en temps réel
✅ **Multilingue** - Support Français/Arabe
✅ **Mode sombre** - Thème clair/sombre

## Build pour la production

```bash
npm run build
```

Les fichiers optimisés seront dans le dossier `build/`

## Déploiement

### Vercel (recommandé)

1. Installez Vercel CLI : `npm i -g vercel`
2. Déployez : `vercel`
3. Ajoutez vos variables d'environnement dans le dashboard Vercel

### Netlify

1. Connectez votre repo GitHub
2. Build command : `npm run build`
3. Publish directory : `build`
4. Ajoutez vos variables d'environnement

## Support

Pour toute question ou problème :
- Consultez la documentation Supabase : [https://supabase.com/docs](https://supabase.com/docs)
- Vérifiez les logs de la console du navigateur
- Vérifiez les logs Supabase dans le dashboard

## Prochaines étapes

- [ ] Configurer WhatsApp Business API pour les rappels
- [ ] Configurer un service SMS (Twilio, etc.)
- [ ] Ajouter des tests automatisés
- [ ] Configurer le mode PWA pour l'installation mobile
- [ ] Ajouter l'export PDF des plannings

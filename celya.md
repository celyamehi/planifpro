Cahier des Charges – PlanifPro (React)
1. Contexte et objectifs
PlanifPro est une application de gestion de rendez-vous destinée aux professionnels (salons, cabinets médicaux, garages, etc.), offrant une interface bilingue (français / arabe) et des rappels automatisés (WhatsApp / SMS). L’objectif est de fournir un outil simple, responsive et fiable, basé sur Supabase pour la gestion de la base de données, et développé intégralement en React.

2. Architecture technique
Frontend

Framework : React (create-react-app ou Next.js selon préférence)

Styling : Tailwind CSS ou Material-UI

State management : Redux Toolkit ou React Context

Internationalisation : react-i18next pour support français / arabe

PWA & Responsive : service worker, media queries, flexbox/grid
Backend

Base de données & Auth : Supabase (PostgreSQL, Auth, Storage, Functions)

Notifications : Intégration WhatsApp Business API + service SMS
Déploiement & Infrastructure

Hébergement frontend : Vercel, Netlify ou équivalent

Hébergement Supabase : cloud Supabase

Mode hors-ligne : Cache IndexedDB + synchronisation automatique

3. Exigences fonctionnelles
3.1 Écran d’accueil / Tableau de bord
– Logo PlanifPro + date du jour
– Mini-calendrier du jour
– Boutons rapides (React components) :

[+ Ajouter un rendez-vous]

[👥 Liste des clients]

[📅 Planning complet]
– Statistiques : RDV aujourd’hui, annulations, prochain RDV
– Texte bilingue géré par react-i18next
– Design : couleurs douces (bleu clair, blanc, gris), icônes SVG

3.2 Page “Planning / Agenda”
– Vues configurables (day/week/month) via FullCalendar React ou custom
– Composant RDV : client, heure, service, couleur statut
– Actions CRUD via modals React
– Filtres par employé (select)
– Barre d’outils React : Ajouter, Filtrer, Imprimer, Envoyer rappel

3.3 Page “Nouveau rendez-vous”
– Formik + Yup pour gestion formulaire et validation
– Champs contrôlés : client (autocomplete), téléphone, service, date/heure, durée, notes
– Checkbox “Envoyer rappel automatique”
– Boutons React : Enregistrer, Voir dans planning, Envoyer confirmation

3.4 Page “Clients”
– Table React : noms, téléphones, historique (expanding rows), notes internes
– Recherche rapide (debounced input)
– Bouton d’ajout client (modal form)

3.5 Page “Paramètres”
– Sections accordéon React :

Rappels (1 h, 24 h)

Langue (select FR/AR)

Gestion employés (CRUD)

Sauvegarde (toggle locale/cloud)

Licence / paiement

3.6 Notifications & Rappels
– Panneau latéral React (drawer) :

Rappels à envoyer

RDV modifiés/annulés

Alertes “Client en retard” / “Nouveau message WhatsApp”

4. Exigences non-fonctionnelles
4.1 Performances
– Chargement initial < 2 s
– Render fluide avec > 500 éléments
– Code splitting React + lazy loading

4.2 Sécurité
– Auth Supabase Auth (email/MFA)
– Rôles React Route Guards : Admin, Employé, Lecture seule
– Chiffrement SSL/TLS, protection XSS/CSRF

4.3 Accessibilité
– Responsive (mobile, tablette, desktop)
– Mode sombre / clair (CSS variables)
– Polices : Roboto, Noto Sans Arabic
– WCAG 2.1 AA (aria-attributes, focus states)

4.4 Maintenance & évolutivité
– Composants React réutilisables
– API RESTful ou GraphQL (via Supabase)
– Tests unitaires (Jest + React Testing Library)
– Tests d’intégration (Cypress)
– Documentation Storybook + commentaires JSDoc
5. Critères de succès
L’application React doit être fluide, intuitive, multilingue et responsive, avec un taux de réussite des rappels > 95% et une adoption rapide sans formation poussée.
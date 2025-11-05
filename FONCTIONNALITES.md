# 📋 Fonctionnalités de PlanifPro

> Interface de gestion de rendez-vous multilingue FR/AR avec thème clair/sombre, planning, clients, confirmations par téléphone et services.

---

## 🗓️ 1. Gestion de Planning  
**Description** : Planifiez et visualisez vos rendez-vous avec un calendrier intuitif.  
**Route** : `/planning`  
**Interface** : Calendrier mensuel avec créneaux horaires, clic pour créer/modifier un RDV.  

---

## 👥 2. Gestion des Clients  
**Description** : Recherche, historique et fiches clients complètes.  
**Route** : `/clients`  
**Interface** : Tableau des clients avec recherche, nom, téléphone, email, boutons Modifier/Supprimer.  

---

## 📞 3. Appels à faire (Confirmations)  
**Description** : Confirmez les rendez-vous de demain avec filtres avancés.  
**Route** : `/calls`  
**Interface** : Liste des RDV de demain, filtres (statut, employé, plage horaire, recherche), boutons Modifier/Confirmer.  

---

## 🛠️ 4. Gestion des Services  
**Description** : Créez et gérez vos services, durées et tarifs.  
**Route** : `/services`  
**Interface** : Grille de cartes services avec nom, durée, prix, boutons Modifier/Supprimer, modal d’ajout.  

---

## 🌍 5. Multilingue FR/AR  
**Description** : Interface bilingue français / arabe.  
**Route** : Disponible sur toutes les pages (toggle en sidebar ou settings).  
**Interface** : Bouton FR/AR dans la sidebar et dans Paramètres, changement instantané de langue.  

---

## 🌓 6. Thème Clair / Sombre  
**Description** : Basculez facilement entre clair et sombre.  
**Route** : Disponible sur toutes les pages (toggle en sidebar ou settings).  
**Interface** : Icônes 🌙/☀️ dans la sidebar et dans Paramètres, changement instantané du thème.  

---

## 🏢 7. Gestion des Employés  
**Description** : Ajoutez, modifiez ou supprimez des employés.  
**Route** : `/settings` (section Employés)  
**Interface** : Liste des employés avec nom/email, boutons Modifier/Supprimer, modal d’ajout.  

---

## ⚙️ 8. Paramètres (Horaires de travail)  
**Description** : Définissez les horaires d’ouverture par jour.  
**Route** : `/settings` (section Horaires de travail)  
**Interface** : 7 lignes (Lundi → Dimanche) avec checkbox “Ouvert” et heures début/fin, bouton Enregistrer.  

---

## 📊 9. Tableau de bord (Dashboard)  
**Description** : Vue d’ensemble rapide des RDV du jour et statistiques.  
**Route** : `/dashboard`  
**Interface** : Cartes avec “Rendez-vous aujourd’hui”, “Clients uniques”, “Services actifs”, “Employés”.  

---

## 🔄 10. Mode Démo  
**Description** : Testez toutes les fonctionnalités sans créer de compte.  
**Route** : Accueil → bouton “Voir une démo”  
**Interface** : Flag localStorage `demo=1`, données factices, toutes les pages accessibles sans authentification.  

---

## 📝 Notes
- Toutes les pages responsives (mobile/desktop).
- Synchronisation en temps réel avec Supabase (sauf mode démo).
- Persistance locale pour les préférences (langue, thème, horaires).
- Interface moderne avec TailwindCSS et Lucide icons.

# 📞 Tableau des appels à faire - PlanifPro

## 🎯 Fonctionnalité

Remplacement du système automatique de rappels n8n par un **tableau de bord manuel** qui liste tous les clients à appeler pour confirmer les rendez-vous de demain.

## ✨ Caractéristiques

### 📊 Vue d'ensemble
- **Tableau complet** des rendez-vous de demain nécessitant une confirmation
- **Statistiques en temps réel** :
  - Total d'appels à faire
  - Nombre de rendez-vous confirmés
  - Nombre de rendez-vous en attente
- **Actualisation manuelle** avec bouton de rafraîchissement

### 📋 Informations affichées

Pour chaque rendez-vous :
- ✅ **Nom du client** avec avatar
- ✅ **Email du client** (si disponible)
- ✅ **Numéro de téléphone** (cliquable pour appeler directement)
- ✅ **Date et heure** du rendez-vous
- ✅ **Service** et durée
- ✅ **Employé** assigné
- ✅ **Statut** (Confirmé / En attente)
- ✅ **Bouton "Modifier"** pour changer date/heure/notes
- ✅ **Bouton "Confirmer"** pour valider l'appel

### 🔍 Filtres automatiques

Le tableau affiche uniquement les rendez-vous qui :
- 📅 Sont prévus **demain**
- ✅ Ont l'option **"Envoyer rappel"** activée
- 📌 Ont le statut **"Confirmé"** ou **"En attente"**
- ⏰ Sont triés par **heure** (du plus tôt au plus tard)

## 🚀 Utilisation

### Accès à la page
1. Connectez-vous à PlanifPro
2. Cliquez sur **"Appels à faire"** dans le menu de gauche (icône 📞)

### Effectuer les appels
1. **Cliquez sur le numéro de téléphone** pour appeler directement (sur mobile)
2. **Si besoin, cliquez sur "Modifier"** pour :
   - Changer la date du rendez-vous
   - Modifier l'heure
   - Ajouter des notes (demandes spéciales du client)
3. **Confirmez le rendez-vous** avec le client par téléphone
4. **Cliquez sur "Confirmer"** pour valider la confirmation
5. Le rendez-vous passe de **"En attente"** (badge jaune) à **"Confirmé"** (badge vert)
6. Le rendez-vous **reste visible** dans la liste pour suivi

### Utiliser les filtres
La page dispose de 5 filtres ultra-puissants :

1. **🔍 Recherche** : Rechercher par nom de client ou numéro de téléphone
2. **📊 Statut** : Filtrer par statut (Tous / En attente / Confirmés)
3. **👤 Employé** : Filtrer par employé assigné
4. **⏰ Plage horaire** : Filtrer par moment de la journée
   - 🌅 Matin (8h-12h)
   - ☀️ Après-midi (12h-18h)
   - 🌙 Soir (18h-22h)
5. **🕐 Créneau précis** : Filtrer par heure exacte
   - 08h-09h, 09h-10h, 10h-11h, 11h-12h
   - 12h-13h, 13h-14h, 14h-15h, 15h-16h
   - 16h-17h, 17h-18h, 18h-19h, 19h-20h
   - 20h-21h, 21h-22h

**Fonctionnalités des filtres :**
- Les 5 filtres se combinent entre eux
- Les statistiques s'adaptent automatiquement
- Badge "Filtres actifs" affiche les filtres en cours
- Bouton "Réinitialiser" pour tout effacer d'un clic
- **Précision maximale** : Cibler une heure précise de la journée

### Actualiser la liste
- Cliquez sur le bouton **"Actualiser"** en haut à droite
- La liste se recharge avec les dernières données

## 📁 Fichiers créés/modifiés

### Nouveau fichier
- `src/pages/CallList.js` - Page principale du tableau des appels

### Fichiers modifiés
- `src/App.js` - Ajout de la route `/calls`
- `src/components/Layout/Sidebar.js` - Ajout du lien dans le menu

## 🎨 Design

### Cartes statistiques
- **Bleu** : Total à appeler
- **Vert** : Rendez-vous confirmés
- **Orange** : Rendez-vous en attente

### Tableau
- **Responsive** : S'adapte à tous les écrans
- **Dark mode** : Compatible avec le thème sombre
- **Hover effects** : Ligne surlignée au survol
- **Icons** : Icônes claires pour chaque information

### États
- **Chargement** : Spinner animé
- **Erreur** : Message d'erreur en rouge
- **Liste vide** : Message de confirmation avec icône verte
- **Instructions** : Encadré bleu avec les consignes d'utilisation

## 🔧 Fonctionnement technique

### Requête Supabase
```javascript
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = tomorrow.toISOString().split('T')[0];

const { data, error } = await supabase
  .from('appointments')
  .select('*, clients(*), employees(*)')
  .eq('date', tomorrowStr)
  .eq('send_reminder', true)
  .in('status', ['pending', 'confirmed'])
  .order('time', { ascending: true });
```

### Confirmation du rendez-vous
```javascript
const { error } = await supabase
  .from('appointments')
  .update({ 
    status: 'confirmed',
    reminder_sent: true 
  })
  .eq('id', appointmentId);
```

## 📱 Fonctionnalités mobiles

- **Appel direct** : Cliquer sur le numéro lance l'application téléphone
- **Responsive** : Tableau adapté aux petits écrans
- **Touch-friendly** : Boutons suffisamment grands pour le tactile

## ✅ Avantages par rapport à n8n

| Critère | n8n automatique | Tableau manuel |
|---------|----------------|----------------|
| **Configuration** | Complexe (API, credentials) | ✅ Simple (déjà intégré) |
| **Coût** | Twilio/WhatsApp payant | ✅ Gratuit |
| **Contrôle** | Automatique | ✅ Total contrôle |
| **Personnalisation** | Message fixe | ✅ Conversation personnalisée |
| **Fiabilité** | Dépend de services externes | ✅ 100% interne |
| **Maintenance** | Nécessite surveillance | ✅ Aucune maintenance |

## 🎯 Workflow recommandé

### Chaque jour à 13h
1. Ouvrez PlanifPro
2. Allez sur **"Appels à faire"**
3. Consultez la liste des clients à appeler (statut "En attente")
4. Appelez chaque client dans l'ordre
5. Si le client confirme, cliquez sur **"Confirmer"** → Le badge passe au vert
6. Si le client annule, modifiez le rendez-vous dans le Planning
7. À la fin, tous les rendez-vous devraient avoir un badge vert (confirmés)

### Conseils
- 💡 **Préparez un script** de confirmation standard
- 💡 **Notez les changements** si le client veut modifier l'heure
- 💡 **Confirmez immédiatement** après chaque appel pour ne pas oublier
- 💡 **Vérifiez les notes** du client avant d'appeler
- 💡 **Les badges verts** indiquent les rendez-vous confirmés

## 🔮 Améliorations futures possibles

- [ ] **Filtres** : Par employé, par service, par statut
- [ ] **Recherche** : Rechercher un client spécifique
- [ ] **Export** : Exporter la liste en PDF ou Excel
- [ ] **Historique** : Voir les appels effectués les jours précédents
- [ ] **Rappels** : Notification navigateur à 13h pour rappeler de faire les appels
- [ ] **Notes d'appel** : Ajouter des notes après chaque appel
- [ ] **Statistiques** : Taux de confirmation, temps moyen par appel

## 📝 Notes importantes

- ⚠️ **La colonne `reminder_sent`** doit exister dans la table `appointments`
- ⚠️ **Les numéros de téléphone** doivent être au format cliquable (avec indicatif)
- ⚠️ **La date de demain** est calculée automatiquement (pas besoin de configuration)
- ⚠️ **Les rendez-vous annulés** n'apparaissent pas dans la liste

## 🚀 Prochaines étapes

1. ✅ **Tester la page** avec des rendez-vous de test
2. ✅ **Vérifier** que le bouton "Appelé" fonctionne
3. ✅ **Former les utilisateurs** à l'utilisation du tableau
4. ✅ **Établir une routine** quotidienne à 13h

---

**Cette solution est plus simple, gratuite et offre un meilleur contrôle que l'automatisation n8n !** 🎉

# ❌ Comment annuler un rendez-vous et compter les annulations

## 🎯 Explication simple

### Le compteur "Annulations" sur le Dashboard

Le compteur affiche **le nombre de rendez-vous annulés aujourd'hui**.

```
Annulations: 2
→ Signifie que 2 rendez-vous ont été annulés aujourd'hui
```

## 📝 Comment annuler un rendez-vous ?

### Méthode 1 : Depuis le Planning (Calendrier)

1. **Allez sur "Planning complet"** (bouton violet en haut du Dashboard)
2. **Cliquez sur le rendez-vous** que vous voulez annuler
3. **Un formulaire s'ouvre** avec toutes les informations du RDV
4. **Trouvez le champ "Statut"** (vers le bas du formulaire)
5. **Sélectionnez "Annulé"** dans la liste déroulante
   ```
   Statut:
   [ En attente      ▼]  ← Cliquez ici
   [ Confirmé        ]
   [ Annulé          ]  ← Sélectionnez ça
   [ Complété        ]
   ```
6. **Cliquez sur "Enregistrer"**
7. ✅ **Le rendez-vous est maintenant annulé !**

### Méthode 2 : Depuis "Nouveau rendez-vous"

Si vous créez un RDV par erreur :
1. Allez dans le Planning
2. Cliquez sur le RDV
3. Changez le statut à "Annulé"
4. Enregistrez

## 🔄 Ce qui se passe après l'annulation

### 1. Sur le Planning (Calendrier)
- Le rendez-vous devient **ROUGE** 🔴
- Il reste visible mais clairement marqué comme annulé

### 2. Sur le Dashboard
- Le compteur **"Annulations"** augmente de +1
- Le rendez-vous annulé **n'apparaît plus** dans "Prochain RDV"
- Il reste visible dans la liste "Aujourd'hui" avec une **barre rouge**

### 3. Dans la base de données
- Le statut du RDV passe à `status = 'cancelled'`
- Le RDV n'est pas supprimé, juste marqué comme annulé

## 📊 Les 4 statuts possibles

| Statut | Couleur | Signification | Compte dans "Annulations" ? |
|--------|---------|---------------|----------------------------|
| **En attente** | 🟡 Jaune | RDV pas encore confirmé | ❌ Non |
| **Confirmé** | 🟢 Vert | RDV confirmé par le client | ❌ Non |
| **Annulé** | 🔴 Rouge | RDV annulé | ✅ **OUI** |
| **Complété** | 🔵 Bleu | RDV terminé | ❌ Non |

## 💡 Exemples concrets

### Exemple 1 : Client annule par téléphone

**Situation :** Marie Dupont appelle à 10h pour annuler son RDV de 14h

**Actions :**
1. Allez sur Planning
2. Cliquez sur le RDV de Marie à 14h
3. Changez le statut à "Annulé"
4. Ajoutez une note : "Client a annulé par téléphone à 10h"
5. Enregistrez

**Résultat :**
- Le RDV devient rouge sur le calendrier
- Le compteur "Annulations" passe de 0 à 1
- Vous pouvez utiliser le créneau 14h pour un autre client

### Exemple 2 : Plusieurs annulations dans la journée

**Situation :** 3 clients annulent aujourd'hui

**Dashboard affiche :**
```
RDV aujourd'hui: 8
→ Vous aviez 8 RDV prévus au total

Annulations: 3
→ 3 clients ont annulé

Prochain RDV: 15:00
→ Votre prochain RDV actif (non annulé)
```

**Calcul :**
- 8 RDV au total
- 3 annulés
- = 5 RDV actifs restants

## 🔍 Comment le système compte ?

### Code technique (pour information)

```javascript
// Le système filtre tous les RDV d'aujourd'hui
const appointments = [...]; // Tous les RDV d'aujourd'hui

// Il compte ceux qui ont status = 'cancelled'
const cancelled = appointments.filter(apt => 
  apt.status === 'cancelled'
).length;

// Résultat affiché dans "Annulations"
Annulations: cancelled  // Exemple: 2
```

### En français simple

1. Le système regarde **tous les rendez-vous d'aujourd'hui**
2. Il compte **combien ont le statut "Annulé"**
3. Il affiche ce nombre dans la carte "Annulations"

## ⚠️ Important à savoir

### Les annulations ne sont PAS supprimées
- Le RDV reste dans la base de données
- Il est juste marqué comme "annulé"
- Vous pouvez toujours le voir dans le Planning (en rouge)
- Utile pour les statistiques et l'historique

### Différence entre Annuler et Supprimer
- **Annuler** : Change le statut à "Annulé" (recommandé)
- **Supprimer** : Efface complètement le RDV (pas recommandé)

**💡 Conseil :** Toujours **annuler** plutôt que supprimer pour garder l'historique

## 📱 Workflow recommandé

### Quand un client annule :

1. **Notez l'heure de l'annulation**
2. **Allez sur Planning**
3. **Cliquez sur le RDV**
4. **Changez le statut à "Annulé"**
5. **Ajoutez une note** : "Annulé le [date] à [heure] - Raison: [raison]"
6. **Enregistrez**
7. **Vérifiez le Dashboard** : Le compteur "Annulations" a augmenté

### Utiliser les créneaux libérés :

1. Regardez les RDV annulés (rouges sur le Planning)
2. Proposez ces créneaux à d'autres clients
3. Créez un nouveau RDV sur le même créneau
4. Le créneau est maintenant utilisé !

## 🎯 Résumé rapide

| Question | Réponse |
|----------|---------|
| Comment annuler ? | Planning → Clic sur RDV → Statut "Annulé" → Enregistrer |
| Où voir les annulations ? | Dashboard → Carte "Annulations" |
| Quelle couleur ? | 🔴 Rouge sur le calendrier |
| Le RDV disparaît ? | Non, il reste visible en rouge |
| Compte dans le total ? | Oui, dans "RDV aujourd'hui" |
| Compte dans "Prochain RDV" ? | Non, ignoré |

---

**Maintenant vous savez tout sur les annulations !** 🎉

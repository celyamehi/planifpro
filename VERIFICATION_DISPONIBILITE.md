# ✅ Vérification automatique de disponibilité des employés

## 🎯 Fonctionnalité ajoutée

Le système vérifie **automatiquement** si un employé est disponible avant de créer ou modifier un rendez-vous.

## 🔍 Comment ça fonctionne ?

### Vérification en temps réel

Dès que vous sélectionnez ou modifiez :
- ✅ **L'employé**
- ✅ **La date**
- ✅ **L'heure**
- ✅ **La durée**

Le système vérifie **instantanément** si l'employé est libre.

### Vérification avant sauvegarde

Quand vous cliquez sur **"Enregistrer"**, le système :
1. Vérifie une dernière fois la disponibilité
2. Si **disponible** → Sauvegarde le RDV ✅
3. Si **occupé** → Affiche une erreur ❌

## 📊 Ce qui est vérifié

### 1. Chevauchement d'horaires

Le système prend en compte la **durée complète** du rendez-vous.

**Exemple :**
```
RDV existant : 14h00 - 15h30 (90 minutes)
Nouveau RDV  : 15h00 - 16h00 (60 minutes)

❌ CONFLIT ! 
→ L'employé est occupé jusqu'à 15h30
→ Le nouveau RDV commence à 15h00
```

### 2. Tous les scénarios de conflit

| Scénario | RDV existant | Nouveau RDV | Résultat |
|----------|--------------|-------------|----------|
| **Début pendant** | 14h-15h30 | 15h-16h | ❌ Conflit |
| **Fin pendant** | 14h-15h30 | 13h-14h30 | ❌ Conflit |
| **Englobe** | 14h-15h | 13h-16h | ❌ Conflit |
| **Avant** | 14h-15h | 12h-13h | ✅ OK |
| **Après** | 14h-15h | 16h-17h | ✅ OK |

### 3. RDV ignorés

Le système **ignore** :
- ❌ Les RDV **annulés** (status = 'cancelled')
- ❌ Le RDV **en cours de modification** (si vous modifiez un RDV existant)

## 💡 Messages d'erreur

### Message détaillé

Quand un conflit est détecté :

```
❌ Jean Dupont est déjà occupé(e) de 14:00 à 15:30 
   (Massage thérapeutique - Marie Martin)

💡 Suggestions : Choisissez un autre employé ou une autre heure
```

Le message indique :
- 👤 **Nom de l'employé** occupé
- ⏰ **Plage horaire** occupée
- 📋 **Service** en cours
- 👥 **Client** du RDV existant

### Indicateur de vérification

Pendant la vérification :
```
🔍 Vérification de la disponibilité...
```

## 🎨 Interface utilisateur

### Encadré d'erreur

```
┌─────────────────────────────────────────────────┐
│ ❌ Jean Dupont est déjà occupé(e) de 14:00 à   │
│    15:30 (Massage - Marie Martin)               │
│                                                  │
│ 💡 Suggestions : Choisissez un autre employé   │
│    ou une autre heure                           │
└─────────────────────────────────────────────────┘
```

L'encadré apparaît :
- 🔴 En **rouge** pour attirer l'attention
- 📍 En **haut du formulaire**
- 📜 Avec **scroll automatique** vers le haut

## 📝 Exemples concrets

### Exemple 1 : Durée qui chevauche

**Situation :**
- RDV existant : Marie à 14h00 (durée 90 min → fin à 15h30)
- Nouveau RDV : Jean à 15h00 (durée 60 min)

**Résultat :**
```
❌ ERREUR
L'employé est occupé de 14:00 à 15:30
Le nouveau RDV ne peut pas commencer à 15h00
```

**Solution :**
- Prendre RDV à **15h30** ou après
- OU choisir un **autre employé**

### Exemple 2 : RDV consécutifs OK

**Situation :**
- RDV existant : Marie à 14h00 (durée 60 min → fin à 15h00)
- Nouveau RDV : Jean à 15h00 (durée 60 min)

**Résultat :**
```
✅ OK
Le RDV se termine à 15h00
Le nouveau commence à 15h00
Pas de chevauchement !
```

### Exemple 3 : Plusieurs RDV dans la journée

**Situation :**
- RDV 1 : 09h00-10h00
- RDV 2 : 11h00-12h30
- RDV 3 : 14h00-15h00
- Nouveau : 10h30-11h30

**Résultat :**
```
❌ ERREUR
Conflit avec le RDV de 11h00-12h30
```

**Solution :**
- Prendre entre 10h00-11h00 ✅
- OU entre 12h30-14h00 ✅
- OU après 15h00 ✅

## 🔄 Workflow recommandé

### Créer un nouveau RDV

1. **Sélectionnez le client**
2. **Choisissez l'employé** → Vérification automatique
3. **Sélectionnez la date** → Vérification automatique
4. **Choisissez l'heure** → Vérification automatique
5. **Définissez la durée** → Vérification automatique
6. Si ❌ erreur → **Ajustez** l'employé ou l'heure
7. Si ✅ OK → **Enregistrez**

### Si conflit détecté

**Option 1 : Changer l'heure**
- Regardez l'heure de fin suggérée
- Prenez RDV après cette heure

**Option 2 : Changer l'employé**
- Sélectionnez un autre employé
- Le système vérifie automatiquement

**Option 3 : Changer la date**
- Choisissez un autre jour
- Même heure, jour différent

## ⚙️ Détails techniques

### Algorithme de vérification

```javascript
// Convertir en minutes pour faciliter les calculs
nouveauDébut = 15:00 → 900 minutes
nouveauFin = 16:00 → 960 minutes

existantDébut = 14:00 → 840 minutes
existantFin = 15:30 → 930 minutes

// Vérifier le chevauchement
conflit = (
  (nouveauDébut >= existantDébut && nouveauDébut < existantFin) ||
  (nouveauFin > existantDébut && nouveauFin <= existantFin) ||
  (nouveauDébut <= existantDébut && nouveauFin >= existantFin)
)
```

### Requête base de données

```javascript
// Récupérer tous les RDV de l'employé pour cette date
const rdvExistants = await getAppointments({
  employeeId: employéSélectionné,
  date: dateSélectionnée
});

// Filtrer les RDV annulés
const rdvActifs = rdvExistants.filter(rdv => 
  rdv.status !== 'cancelled'
);

// Vérifier chaque RDV actif
for (const rdv of rdvActifs) {
  if (chevauchement(nouveauRDV, rdv)) {
    return ERREUR;
  }
}

return OK;
```

## ✨ Avantages

- ✅ **Évite les doubles réservations**
- ✅ **Optimise le planning**
- ✅ **Feedback instantané**
- ✅ **Suggestions automatiques**
- ✅ **Prend en compte la durée réelle**
- ✅ **Ignore les RDV annulés**
- ✅ **Vérification en temps réel**

## 🎯 Cas particuliers

### Modification d'un RDV existant

Quand vous modifiez un RDV :
- Le système **ignore ce RDV** dans la vérification
- Vous pouvez changer l'heure sans conflit avec lui-même

### RDV annulés

Les RDV avec statut "Annulé" :
- Ne bloquent **pas** les créneaux
- Sont **ignorés** dans la vérification
- Libèrent leur créneau pour d'autres RDV

### Plusieurs employés

Si un employé est occupé :
- Sélectionnez un **autre employé**
- Le système vérifie **automatiquement** sa disponibilité
- Chaque employé a son propre planning

## 📊 Résumé

| Fonctionnalité | Description |
|----------------|-------------|
| **Vérification** | Automatique en temps réel |
| **Déclenchement** | Changement employé/date/heure/durée |
| **Prise en compte** | Durée complète du RDV |
| **Ignore** | RDV annulés |
| **Message** | Détaillé avec suggestions |
| **Blocage** | Impossible de sauvegarder si conflit |

---

**Le système garantit qu'aucun employé ne peut avoir 2 RDV en même temps !** 🎉✅

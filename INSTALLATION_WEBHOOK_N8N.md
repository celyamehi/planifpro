# 🚀 Installation rapide : Webhook n8n pour rappels

## 📋 Étapes à suivre

### 1️⃣ Obtenir l'URL du webhook n8n

Dans votre workflow n8n :
1. Cliquez sur le node **Webhook**
2. Copiez l'URL qui s'affiche (exemple : `https://votre-instance.app.n8n.cloud/webhook/nouveau-rendez-vous`)

### 2️⃣ Modifier le fichier SQL

Ouvrez le fichier `supabase/webhook_n8n.sql` et remplacez :

```sql
webhook_url TEXT := 'VOTRE_URL_WEBHOOK_N8N_ICI';
```

Par votre vraie URL :

```sql
webhook_url TEXT := 'https://votre-instance.app.n8n.cloud/webhook/nouveau-rendez-vous';
```

**⚠️ IMPORTANT : Remplacez l'URL à 2 endroits dans le fichier !**
- Ligne ~10 (fonction `notify_n8n_new_appointment`)
- Ligne ~50 (fonction `notify_n8n_appointment_updated`)

### 3️⃣ Exécuter le script dans Supabase

1. Allez sur https://supabase.com
2. Connectez-vous à votre projet
3. Allez dans **SQL Editor**
4. Cliquez sur **New query**
5. Copiez-collez le contenu de `webhook_n8n.sql` (avec votre URL)
6. Cliquez sur **Run** (ou F5)

### 4️⃣ Vérifier que ça fonctionne

Exécutez cette requête pour vérifier :

```sql
-- Vérifier que le trigger existe
SELECT 
  trigger_name, 
  event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'on_appointment_created';
```

Vous devriez voir :
```
trigger_name            | event_object_table
------------------------|-------------------
on_appointment_created  | appointments
```

### 5️⃣ Tester le système

1. **Dans votre app PlanifPro** :
   - Créez un nouveau rendez-vous
   - Cochez "Envoyer rappel automatique"
   - Date : Demain ou après-demain
   - Heure : N'importe quelle heure
   - Cliquez sur "Confirmer"

2. **Dans n8n** :
   - Allez dans **Executions** (menu de gauche)
   - Vous devriez voir une nouvelle exécution
   - Cliquez dessus pour voir les détails

3. **Vérifier les données reçues** :
   - Dans n8n, vous devriez voir les données du rendez-vous
   - Vérifiez que `date`, `time`, `phone` sont présents

## 📊 Structure des données envoyées à n8n

Voici ce que n8n reçoit :

```json
{
  "id": "uuid-du-rendez-vous",
  "client_id": "uuid-du-client",
  "employee_id": "uuid-de-l-employe",
  "business_id": "uuid-de-l-entreprise",
  "service": "Nom du service",
  "date": "2025-10-10",
  "time": "14:00",
  "duration": 60,
  "phone": "+33612345678",
  "status": "confirmed",
  "send_reminder": true,
  "created_at": "2025-10-09T15:30:00Z"
}
```

## 🎯 Configuration du workflow n8n pour rappel à 13h la veille

### Node 1 : Webhook (déjà fait ✅)

### Node 2 : Code - Calculer la date du rappel

```javascript
// Récupérer la date et l'heure du rendez-vous
const appointmentDate = new Date($json.date + 'T' + $json.time);

// Calculer la veille à 13h
const reminderDate = new Date(appointmentDate);
reminderDate.setDate(reminderDate.getDate() - 1); // Jour d'avant
reminderDate.setHours(13, 0, 0, 0); // 13h00

// Vérifier que le rappel est dans le futur
const now = new Date();
const shouldSend = reminderDate > now;

return {
  appointment: $json,
  reminderDate: reminderDate.toISOString(),
  shouldSend: shouldSend,
  clientPhone: $json.phone,
  appointmentDateTime: appointmentDate.toISOString()
};
```

### Node 3 : IF - Vérifier si on doit envoyer

**Condition** :
```javascript
{{$json.shouldSend}} === true
```

### Node 4 : Wait - Attendre jusqu'à 13h la veille

**Wait Until** : `{{$json.reminderDate}}`

### Node 5 : Supabase - Récupérer les infos du client

- **Operation** : Select
- **Table** : `appointments`
- **Filter** : `id` = `{{$json.appointment.id}}`
- **Join** : `clients(*)`

### Node 6 : IF - Vérifier que le RDV n'est pas annulé

**Condition** :
```javascript
{{$json.status}} === 'confirmed' || {{$json.status}} === 'pending'
```

### Node 7 : Twilio SMS - Envoyer le rappel

- **Account SID** : Votre Twilio SID
- **Auth Token** : Votre Twilio Token
- **From** : Votre numéro Twilio
- **To** : `{{$json.phone}}`
- **Message** :
```
Bonjour {{$json.clients.name}},

Rappel : Votre rendez-vous est prévu demain le {{$json.date}} à {{$json.time}}.

À bientôt !
PlanifPro
```

### Node 8 : Supabase - Créer une notification

- **Operation** : Insert
- **Table** : `notifications`
- **Data** :
```json
{
  "user_id": "{{$json.user_id}}",
  "type": "reminder",
  "message": "Rappel envoyé à {{$json.clients.name}} pour le RDV de demain",
  "appointment_id": "{{$json.id}}",
  "read": false
}
```

## 🐛 Dépannage

### Erreur : "extension http does not exist"

**Solution** :
```sql
CREATE EXTENSION IF NOT EXISTS http;
```

### Erreur : "permission denied for function http_post"

**Solution** : Vous devez être admin de la base de données. Contactez le support Supabase si nécessaire.

### Le webhook n'est pas reçu dans n8n

**Vérifications** :
1. L'URL du webhook est correcte dans le SQL
2. Le workflow n8n est **activé** (toggle en haut à droite)
3. Le rendez-vous a bien `send_reminder = true`
4. Le statut est `confirmed` ou `pending`

### Le SMS n'est pas envoyé

**Vérifications** :
1. Les credentials Twilio sont corrects dans n8n
2. Le numéro de téléphone est au format international (+33...)
3. Vous avez du crédit Twilio
4. Le numéro est vérifié (compte Twilio gratuit)

## ✅ Checklist finale

- [ ] Extension HTTP activée dans Supabase
- [ ] URL webhook n8n copiée
- [ ] Fichier SQL modifié avec la bonne URL
- [ ] Script SQL exécuté dans Supabase
- [ ] Trigger vérifié (requête de vérification)
- [ ] Workflow n8n activé
- [ ] Test effectué avec un rendez-vous
- [ ] Webhook reçu dans n8n
- [ ] Credentials Twilio configurés
- [ ] SMS de test envoyé

## 🎉 C'est prêt !

Une fois tout configuré, le système fonctionne automatiquement :

```
Nouveau RDV créé
    ↓
Webhook envoyé à n8n
    ↓
n8n calcule : veille à 13h
    ↓
n8n attend jusqu'à ce moment
    ↓
SMS envoyé au client
    ↓
Notification créée dans l'app
```

**Besoin d'aide ? Consultez les logs dans n8n (Executions) ! 🚀**

# 🤖 Guide : Automatiser les rappels avec n8n

## 📋 Vue d'ensemble

**n8n** est un outil d'automatisation open-source qui va :
1. Écouter les nouveaux rendez-vous dans Supabase
2. Programmer automatiquement les rappels
3. Envoyer des SMS/Emails au bon moment

## 🎯 Architecture du système

```
Supabase (nouveau rendez-vous)
    ↓ (Webhook)
n8n reçoit l'événement
    ↓
Programme 2 rappels :
  - 24h avant
  - 1h avant
    ↓
Au moment programmé :
  - Envoie SMS (Twilio/autre)
  - Crée notification in-app
  - Envoie email (optionnel)
```

## 📦 Étape 1 : Installer n8n

### Option A : n8n Cloud (Recommandé pour démarrer)
- **URL** : https://n8n.io
- **Prix** : Gratuit jusqu'à 5000 exécutions/mois
- **Avantages** : Aucune installation, toujours disponible

### Option B : Auto-hébergé (Gratuit)

**Avec Docker :**
```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

**Avec npm :**
```bash
npm install n8n -g
n8n start
```

Accédez à : http://localhost:5678

## 🔧 Étape 2 : Configurer Supabase Webhook

### 2.1 Créer une fonction Database Webhook

Dans Supabase SQL Editor, exécutez :

```sql
-- Créer une fonction qui envoie un webhook
CREATE OR REPLACE FUNCTION notify_n8n_new_appointment()
RETURNS TRIGGER AS $$
DECLARE
  webhook_url TEXT := 'https://votre-instance-n8n.app/webhook/nouveau-rendez-vous';
  payload JSON;
BEGIN
  -- Construire le payload
  payload := row_to_json(NEW);
  
  -- Envoyer le webhook (nécessite l'extension http)
  PERFORM net.http_post(
    url := webhook_url,
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := payload::text
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Créer le trigger
CREATE TRIGGER on_appointment_created
  AFTER INSERT ON appointments
  FOR EACH ROW
  WHEN (NEW.send_reminder = true)
  EXECUTE FUNCTION notify_n8n_new_appointment();
```

### 2.2 Activer l'extension HTTP

```sql
-- Activer l'extension pour les requêtes HTTP
CREATE EXTENSION IF NOT EXISTS http;
```

## 🎨 Étape 3 : Créer le workflow n8n

### 3.1 Créer un nouveau workflow

1. Ouvrez n8n
2. Cliquez sur "New Workflow"
3. Nommez-le "Rappels Rendez-vous PlanifPro"

### 3.2 Ajouter le nœud Webhook

**Node 1 : Webhook**
- Cliquez sur "+" → "Trigger" → "Webhook"
- **HTTP Method** : POST
- **Path** : `nouveau-rendez-vous`
- Copiez l'URL du webhook (vous en aurez besoin pour Supabase)

### 3.3 Ajouter le nœud de traitement

**Node 2 : Code (JavaScript)**
```javascript
// Calculer les dates de rappel
const appointmentDate = new Date($json.date + 'T' + $json.time);
const now = new Date();

// Rappel 24h avant
const reminder24h = new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000);

// Rappel 1h avant
const reminder1h = new Date(appointmentDate.getTime() - 60 * 60 * 1000);

return {
  appointment: $json,
  reminder24h: reminder24h.toISOString(),
  reminder1h: reminder1h.toISOString(),
  shouldSend24h: reminder24h > now,
  shouldSend1h: reminder1h > now,
};
```

### 3.4 Ajouter le nœud Schedule (Rappel 24h)

**Node 3 : Schedule Trigger**
- **Trigger Interval** : Custom
- **Cron Expression** : Calculée dynamiquement
- Connecté au node Code

**Node 4 : Supabase (Récupérer le rendez-vous)**
- **Operation** : Get
- **Table** : appointments
- **Filter** : id = {{$json.appointment.id}}

**Node 5 : IF (Vérifier si toujours valide)**
```javascript
// Vérifier que le rendez-vous n'est pas annulé
return $json.status === 'confirmed' || $json.status === 'pending';
```

**Node 6 : Twilio SMS (Envoyer le rappel)**
- **Account SID** : Votre Twilio SID
- **Auth Token** : Votre Twilio Token
- **From** : Votre numéro Twilio
- **To** : {{$json.phone}}
- **Message** : 
```
Bonjour {{$json.clients.name}},

Rappel : Votre rendez-vous est prévu demain le {{$json.date}} à {{$json.time}}.

À bientôt !
PlanifPro
```

**Node 7 : Supabase (Créer notification)**
- **Operation** : Insert
- **Table** : notifications
- **Data** :
```json
{
  "user_id": "{{$json.user_id}}",
  "type": "reminder",
  "message": "Rappel : Rendez-vous demain à {{$json.time}}",
  "appointment_id": "{{$json.id}}",
  "read": false
}
```

### 3.5 Répéter pour le rappel 1h

Dupliquez les nodes 3-7 pour le rappel 1h avant.

## 🎨 Workflow visuel complet

```
[Webhook: Nouveau RDV]
    ↓
[Code: Calculer dates]
    ↓
[Split: 2 branches]
    ↓                    ↓
[Wait 24h]          [Wait 1h]
    ↓                    ↓
[Get RDV]           [Get RDV]
    ↓                    ↓
[IF: Confirmé?]     [IF: Confirmé?]
    ↓                    ↓
[Twilio SMS]        [Twilio SMS]
    ↓                    ↓
[Supabase: Notif]   [Supabase: Notif]
```

## 📱 Étape 4 : Configurer Twilio

### 4.1 Créer un compte Twilio

1. Allez sur https://www.twilio.com/try-twilio
2. Inscrivez-vous (15$ de crédit gratuit)
3. Vérifiez votre numéro de téléphone

### 4.2 Obtenir les identifiants

Dans le Dashboard Twilio :
- **Account SID** : ACxxxxxxxxxxxxxxxxxx
- **Auth Token** : xxxxxxxxxxxxxxxxxx
- **Phone Number** : +33xxxxxxxxx (acheter un numéro)

### 4.3 Prix des SMS

**France :**
- SMS sortant : ~0.08€
- Numéro français : ~1€/mois

**Alternatives moins chères :**
- **OVH SMS** : 0.035€/SMS
- **Orange SMS API** : 0.04€/SMS
- **Octopush** : 0.045€/SMS

## 🔐 Étape 5 : Sécuriser le webhook

### 5.1 Ajouter une authentification

Dans n8n, node Webhook :
- **Authentication** : Header Auth
- **Header Name** : `X-Webhook-Secret`
- **Header Value** : `votre-secret-unique-123456`

### 5.2 Mettre à jour Supabase

```sql
-- Modifier la fonction pour inclure le secret
CREATE OR REPLACE FUNCTION notify_n8n_new_appointment()
RETURNS TRIGGER AS $$
DECLARE
  webhook_url TEXT := 'https://votre-instance-n8n.app/webhook/nouveau-rendez-vous';
  webhook_secret TEXT := 'votre-secret-unique-123456';
  payload JSON;
BEGIN
  payload := row_to_json(NEW);
  
  PERFORM net.http_post(
    url := webhook_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'X-Webhook-Secret', webhook_secret
    ),
    body := payload::text
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## 🧪 Étape 6 : Tester le système

### 6.1 Test manuel dans n8n

1. Dans n8n, cliquez sur "Execute Workflow"
2. Envoyez un test avec Postman ou curl :

```bash
curl -X POST https://votre-n8n.app/webhook/nouveau-rendez-vous \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: votre-secret-unique-123456" \
  -d '{
    "id": "test-123",
    "client_id": "client-456",
    "date": "2025-10-10",
    "time": "14:00",
    "phone": "+33612345678",
    "send_reminder": true,
    "status": "confirmed"
  }'
```

### 6.2 Test réel

1. Créez un rendez-vous dans PlanifPro
2. Cochez "Envoyer rappel automatique"
3. Vérifiez dans n8n que le workflow s'est exécuté
4. Vérifiez que les rappels sont programmés

## 📊 Étape 7 : Monitoring et logs

### 7.1 Dans n8n

- **Executions** : Voir l'historique des exécutions
- **Logs** : Déboguer les erreurs
- **Metrics** : Nombre d'exécutions, taux de succès

### 7.2 Alertes

Configurez des alertes si un workflow échoue :
- Email d'alerte
- Notification Slack
- Webhook vers votre app

## 💰 Coûts estimés

### n8n Cloud
- **Gratuit** : 5000 exécutions/mois
- **Starter** : 20€/mois (20000 exécutions)
- **Pro** : 50€/mois (100000 exécutions)

### SMS (Twilio)
- **100 SMS/mois** : ~8€
- **500 SMS/mois** : ~40€
- **1000 SMS/mois** : ~80€

### Total pour 100 rendez-vous/mois
- n8n : Gratuit
- SMS (200 rappels) : ~16€
- **Total : ~16€/mois**

## 🎯 Workflow n8n complet (JSON)

Voici le workflow complet à importer dans n8n :

```json
{
  "name": "Rappels PlanifPro",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "nouveau-rendez-vous",
        "responseMode": "responseNode",
        "options": {}
      },
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [250, 300]
    },
    {
      "parameters": {
        "jsCode": "const appointmentDate = new Date($json.date + 'T' + $json.time);\nconst now = new Date();\n\nconst reminder24h = new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000);\nconst reminder1h = new Date(appointmentDate.getTime() - 60 * 60 * 1000);\n\nreturn {\n  appointment: $json,\n  reminder24h: reminder24h.toISOString(),\n  reminder1h: reminder1h.toISOString(),\n  shouldSend24h: reminder24h > now,\n  shouldSend1h: reminder1h > now,\n};"
      },
      "name": "Calculer dates",
      "type": "n8n-nodes-base.code",
      "typeVersion": 1,
      "position": [450, 300]
    },
    {
      "parameters": {
        "amount": "={{$json.reminder24h}}",
        "unit": "custom"
      },
      "name": "Wait 24h",
      "type": "n8n-nodes-base.wait",
      "typeVersion": 1,
      "position": [650, 200]
    },
    {
      "parameters": {
        "amount": "={{$json.reminder1h}}",
        "unit": "custom"
      },
      "name": "Wait 1h",
      "type": "n8n-nodes-base.wait",
      "typeVersion": 1,
      "position": [650, 400]
    }
  ],
  "connections": {
    "Webhook": {
      "main": [[{"node": "Calculer dates", "type": "main", "index": 0}]]
    },
    "Calculer dates": {
      "main": [
        [
          {"node": "Wait 24h", "type": "main", "index": 0},
          {"node": "Wait 1h", "type": "main", "index": 0}
        ]
      ]
    }
  }
}
```

## 📚 Ressources utiles

### Documentation
- **n8n** : https://docs.n8n.io
- **Twilio** : https://www.twilio.com/docs/sms
- **Supabase Webhooks** : https://supabase.com/docs/guides/database/webhooks

### Tutoriels vidéo
- n8n Getting Started : https://www.youtube.com/n8n
- Twilio SMS Tutorial : https://www.twilio.com/docs/sms/tutorials

### Communauté
- **n8n Community** : https://community.n8n.io
- **Discord PlanifPro** : (votre serveur)

## ✅ Checklist de mise en place

- [ ] Créer un compte n8n (Cloud ou auto-hébergé)
- [ ] Créer le workflow dans n8n
- [ ] Obtenir l'URL du webhook
- [ ] Activer l'extension HTTP dans Supabase
- [ ] Créer la fonction trigger dans Supabase
- [ ] Créer un compte Twilio
- [ ] Configurer les credentials Twilio dans n8n
- [ ] Tester avec un rendez-vous de test
- [ ] Vérifier la réception du SMS
- [ ] Vérifier la notification in-app
- [ ] Activer le workflow en production

## 🚀 Prochaines étapes

1. **Créer votre compte n8n**
2. **Je vous aide à créer le workflow** (dites-moi quand vous êtes prêt)
3. **Configurer Twilio**
4. **Tester le système**

**Voulez-vous que je vous aide à créer le workflow n8n maintenant ? 🤖**

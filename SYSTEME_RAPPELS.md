# 📱 Système de rappels PlanifPro

## 📊 État actuel

### ✅ Ce qui existe déjà

1. **Checkbox "Envoyer rappel automatique"**
   - Présent dans `AppointmentForm.js`
   - Champ `send_reminder` (boolean)
   - Activé par défaut

2. **Paramètres de rappels**
   - Dans la page Settings
   - Option : Rappel 1 heure avant
   - Option : Rappel 24 heures avant

3. **Table notifications dans Supabase**
   - Stockage des notifications
   - Champs : type, message, read, appointment_id

### ❌ Ce qui manque

1. **Système automatique d'envoi**
   - Pas de cron job / scheduled function
   - Pas de vérification automatique des rendez-vous

2. **Intégration SMS/Email**
   - Pas d'API SMS (Twilio, etc.)
   - Pas d'envoi d'emails

3. **Logique de création des rappels**
   - Les rappels ne sont pas créés automatiquement

## 🔧 Comment fonctionne actuellement le système

### Flux actuel (incomplet)

```
1. Utilisateur crée un rendez-vous
   ↓
2. Checkbox "send_reminder" cochée
   ↓
3. Rendez-vous enregistré dans la DB
   ↓
4. ❌ RIEN NE SE PASSE (pas d'envoi automatique)
```

## 🚀 Solutions pour implémenter les rappels

### Option 1 : Supabase Edge Functions (Recommandé)

**Avantages :**
- Intégré à Supabase
- Serverless (pas de serveur à gérer)
- Gratuit jusqu'à 500k requêtes/mois

**Architecture :**

```
Supabase Cron Job (toutes les 15 min)
   ↓
Vérifie les rendez-vous dans 1h et 24h
   ↓
Crée des notifications
   ↓
Envoie SMS/Email via API externe
```

### Option 2 : Service externe (n8n, Zapier)

**Avantages :**
- No-code / Low-code
- Facile à configurer
- Intégrations prêtes à l'emploi

**Architecture :**

```
Webhook Supabase (nouveau rendez-vous)
   ↓
n8n/Zapier reçoit l'événement
   ↓
Programme les rappels
   ↓
Envoie SMS/Email au bon moment
```

### Option 3 : Backend Node.js

**Avantages :**
- Contrôle total
- Personnalisation maximale

**Architecture :**

```
Serveur Node.js + Cron
   ↓
Vérifie la DB toutes les 15 min
   ↓
Envoie les rappels nécessaires
```

## 📝 Implémentation recommandée (Supabase Edge Functions)

### Étape 1 : Créer une Edge Function

```typescript
// supabase/functions/send-reminders/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const now = new Date()
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000)
    const twentyFourHoursLater = new Date(now.getTime() + 24 * 60 * 60 * 1000)

    // Récupérer les rendez-vous qui nécessitent un rappel
    const { data: appointments, error } = await supabase
      .from('appointments')
      .select('*, clients(*)')
      .eq('send_reminder', true)
      .eq('status', 'confirmed')
      .or(`date.eq.${oneHourLater.toISOString().split('T')[0]},date.eq.${twentyFourHoursLater.toISOString().split('T')[0]}`)

    if (error) throw error

    // Pour chaque rendez-vous, envoyer un rappel
    for (const appointment of appointments) {
      // Vérifier si le rappel n'a pas déjà été envoyé
      const { data: existingReminder } = await supabase
        .from('notifications')
        .select('id')
        .eq('appointment_id', appointment.id)
        .eq('type', 'reminder')
        .single()

      if (!existingReminder) {
        // Créer une notification
        await supabase.from('notifications').insert({
          user_id: appointment.user_id,
          type: 'reminder',
          message: `Rappel : Rendez-vous avec ${appointment.clients.name} le ${appointment.date} à ${appointment.time}`,
          appointment_id: appointment.id,
        })

        // Envoyer SMS (optionnel)
        if (appointment.phone) {
          await sendSMS(appointment.phone, `Rappel : Votre rendez-vous est prévu le ${appointment.date} à ${appointment.time}`)
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, processed: appointments.length }),
      { headers: { "Content-Type": "application/json" } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
})

async function sendSMS(phone: string, message: string) {
  // Intégration Twilio, Vonage, ou autre service SMS
  // Exemple avec Twilio :
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID')
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN')
  const fromNumber = Deno.env.get('TWILIO_PHONE_NUMBER')

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: phone,
        From: fromNumber,
        Body: message,
      }),
    }
  )

  return response.json()
}
```

### Étape 2 : Configurer le Cron Job

Dans Supabase Dashboard :
1. Allez dans "Database" > "Extensions"
2. Activez l'extension `pg_cron`
3. Créez un cron job :

```sql
-- Exécuter toutes les 15 minutes
SELECT cron.schedule(
  'send-reminders',
  '*/15 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/send-reminders',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

### Étape 3 : Déployer la fonction

```bash
# Dans le terminal
supabase functions deploy send-reminders
```

## 💬 Intégration SMS (Twilio)

### Configuration Twilio

1. **Créer un compte Twilio**
   - https://www.twilio.com/try-twilio
   - Obtenir : Account SID, Auth Token, Phone Number

2. **Ajouter les variables d'environnement**
   ```bash
   TWILIO_ACCOUNT_SID=ACxxxxx
   TWILIO_AUTH_TOKEN=xxxxx
   TWILIO_PHONE_NUMBER=+33xxxxxxxxx
   ```

3. **Prix approximatif**
   - SMS en France : ~0.08€ par SMS
   - 1000 SMS = ~80€

### Alternative : Services SMS français

- **OVH SMS** : 0.035€/SMS
- **Orange SMS API** : 0.04€/SMS
- **Octopush** : 0.045€/SMS

## 📧 Intégration Email (Alternative)

### Avec Supabase Auth

```typescript
// Utiliser le système d'email de Supabase
await supabase.auth.admin.sendEmail({
  email: appointment.clients.email,
  type: 'email',
  subject: 'Rappel de rendez-vous',
  html: `
    <h1>Rappel de rendez-vous</h1>
    <p>Bonjour ${appointment.clients.name},</p>
    <p>Votre rendez-vous est prévu le ${appointment.date} à ${appointment.time}.</p>
  `
})
```

### Avec SendGrid / Mailgun

```typescript
// Exemple avec SendGrid
const sgMail = require('@sendgrid/mail')
sgMail.setApiKey(process.env.SENDGRID_API_KEY)

await sgMail.send({
  to: appointment.clients.email,
  from: 'noreply@planifpro.com',
  subject: 'Rappel de rendez-vous',
  text: `Votre rendez-vous est prévu le ${appointment.date} à ${appointment.time}`,
  html: `<strong>Votre rendez-vous est prévu le ${appointment.date} à ${appointment.time}</strong>`,
})
```

## 🔔 Notifications in-app (Actuel)

### Ce qui fonctionne déjà

```javascript
// Dans NotificationDrawer.js
const notifications = [
  {
    id: 1,
    type: 'reminder',
    message: 'Rendez-vous dans 1 heure',
    time: '10:30',
    read: false,
  },
  // ...
]
```

### Amélioration : Notifications temps réel

```javascript
// Écouter les changements dans la table notifications
useEffect(() => {
  const subscription = supabase
    .channel('notifications')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
    }, (payload) => {
      // Ajouter la nouvelle notification
      setNotifications(prev => [payload.new, ...prev])
      
      // Afficher une notification navigateur
      if (Notification.permission === 'granted') {
        new Notification('PlanifPro', {
          body: payload.new.message,
          icon: '/logo.png'
        })
      }
    })
    .subscribe()

  return () => {
    subscription.unsubscribe()
  }
}, [])
```

## 📱 Notifications Push (navigateur)

```javascript
// Demander la permission
const requestNotificationPermission = async () => {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission()
    if (permission === 'granted') {
      console.log('Notifications activées')
    }
  }
}

// Afficher une notification
const showNotification = (title, body) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/logo.png',
      badge: '/badge.png',
      vibrate: [200, 100, 200],
    })
  }
}
```

## 🎯 Solution simple (sans Edge Functions)

### Pour commencer rapidement

**1. Créer les rappels lors de la création du rendez-vous**

```javascript
// Dans NewAppointment.js ou AppointmentForm.js
const handleConfirm = async () => {
  // Créer le rendez-vous
  const { data: appointment } = await dbService.createAppointment({...})

  // Si send_reminder est activé
  if (formData.send_reminder) {
    // Créer les notifications programmées
    const appointmentDateTime = new Date(`${formData.date}T${formData.time}`)
    
    // Rappel 24h avant
    const reminder24h = new Date(appointmentDateTime.getTime() - 24 * 60 * 60 * 1000)
    await dbService.createNotification({
      user_id: currentUser.id,
      type: 'reminder',
      message: `Rappel : Rendez-vous demain à ${formData.time}`,
      appointment_id: appointment.id,
      scheduled_for: reminder24h.toISOString(),
    })

    // Rappel 1h avant
    const reminder1h = new Date(appointmentDateTime.getTime() - 60 * 60 * 1000)
    await dbService.createNotification({
      user_id: currentUser.id,
      type: 'reminder',
      message: `Rappel : Rendez-vous dans 1 heure`,
      appointment_id: appointment.id,
      scheduled_for: reminder1h.toISOString(),
    })
  }
}
```

**2. Afficher les rappels au bon moment**

```javascript
// Dans App.js ou Layout.js
useEffect(() => {
  const checkReminders = setInterval(async () => {
    const now = new Date()
    
    // Récupérer les notifications programmées
    const { data: reminders } = await supabase
      .from('notifications')
      .select('*')
      .eq('read', false)
      .lte('scheduled_for', now.toISOString())
    
    // Afficher chaque rappel
    reminders?.forEach(reminder => {
      showNotification('PlanifPro', reminder.message)
      
      // Marquer comme lu
      supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', reminder.id)
    })
  }, 60000) // Vérifier toutes les minutes

  return () => clearInterval(checkReminders)
}, [])
```

## 📊 Comparaison des solutions

| Solution | Coût | Complexité | Fiabilité | SMS/Email |
|----------|------|------------|-----------|-----------|
| **Edge Functions** | Gratuit (500k/mois) | Moyenne | ⭐⭐⭐⭐⭐ | ✅ |
| **n8n/Zapier** | 10-50€/mois | Faible | ⭐⭐⭐⭐ | ✅ |
| **Backend Node.js** | 5-20€/mois | Élevée | ⭐⭐⭐⭐⭐ | ✅ |
| **Solution simple** | Gratuit | Faible | ⭐⭐⭐ | ❌ |

## 🎯 Recommandation

### Pour démarrer rapidement (Phase 1)
✅ **Solution simple** : Notifications in-app uniquement
- Créer les rappels lors de la création du rendez-vous
- Vérifier toutes les minutes côté client
- Afficher les notifications navigateur

### Pour la production (Phase 2)
✅ **Supabase Edge Functions** + **Twilio SMS**
- Rappels automatiques fiables
- SMS pour les clients
- Notifications in-app pour l'utilisateur
- Coût raisonnable

## 📝 Prochaines étapes

1. ✅ Ajouter le champ `scheduled_for` à la table notifications
2. ✅ Créer les rappels lors de la création du rendez-vous
3. ✅ Implémenter la vérification côté client
4. ✅ Demander la permission pour les notifications navigateur
5. ⏳ Configurer Supabase Edge Functions (optionnel)
6. ⏳ Intégrer Twilio pour les SMS (optionnel)

**Voulez-vous que j'implémente la solution simple pour commencer ? 🚀**

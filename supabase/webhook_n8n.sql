-- ========================================
-- Configuration Webhook n8n pour les rappels
-- ========================================

-- 1. Activer l'extension HTTP (si pas déjà fait)
CREATE EXTENSION IF NOT EXISTS http;

-- 2. Créer la fonction qui envoie le webhook à n8n
CREATE OR REPLACE FUNCTION notify_n8n_new_appointment()
RETURNS TRIGGER AS $$
DECLARE
  webhook_url TEXT := 'VOTRE_URL_WEBHOOK_N8N_ICI'; -- À remplacer par votre URL n8n
  payload JSONB;
  http_response http_response;
BEGIN
  -- Construire le payload avec toutes les infos nécessaires
  payload := jsonb_build_object(
    'id', NEW.id,
    'client_id', NEW.client_id,
    'employee_id', NEW.employee_id,
    'business_id', NEW.business_id,
    'service', NEW.service,
    'date', NEW.date,
    'time', NEW.time,
    'duration', NEW.duration,
    'phone', NEW.phone,
    'status', NEW.status,
    'send_reminder', NEW.send_reminder,
    'created_at', NEW.created_at
  );
  
  -- Envoyer le webhook à n8n
  SELECT * INTO http_response FROM http_post(
    webhook_url,
    payload::text,
    'application/json'
  );
  
  -- Logger la réponse (optionnel, pour déboguer)
  RAISE NOTICE 'Webhook envoyé à n8n. Status: %', http_response.status;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- En cas d'erreur, logger mais ne pas bloquer l'insertion
    RAISE WARNING 'Erreur lors de l''envoi du webhook: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Créer le trigger sur la table appointments
DROP TRIGGER IF EXISTS on_appointment_created ON appointments;

CREATE TRIGGER on_appointment_created
  AFTER INSERT ON appointments
  FOR EACH ROW
  WHEN (NEW.send_reminder = true AND NEW.status IN ('confirmed', 'pending'))
  EXECUTE FUNCTION notify_n8n_new_appointment();

-- 4. (Optionnel) Trigger pour les modifications de rendez-vous
CREATE OR REPLACE FUNCTION notify_n8n_appointment_updated()
RETURNS TRIGGER AS $$
DECLARE
  webhook_url TEXT := 'VOTRE_URL_WEBHOOK_N8N_ICI'; -- À remplacer
  payload JSONB;
  http_response http_response;
BEGIN
  -- Seulement si la date/heure change
  IF (OLD.date != NEW.date OR OLD.time != NEW.time) AND NEW.send_reminder = true THEN
    payload := jsonb_build_object(
      'event', 'updated',
      'id', NEW.id,
      'client_id', NEW.client_id,
      'date', NEW.date,
      'time', NEW.time,
      'phone', NEW.phone,
      'old_date', OLD.date,
      'old_time', OLD.time
    );
    
    SELECT * INTO http_response FROM http_post(
      webhook_url,
      payload::text,
      'application/json'
    );
    
    RAISE NOTICE 'Webhook modification envoyé. Status: %', http_response.status;
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Erreur webhook modification: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_appointment_updated ON appointments;

CREATE TRIGGER on_appointment_updated
  AFTER UPDATE ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION notify_n8n_appointment_updated();

-- ========================================
-- INSTRUCTIONS
-- ========================================

-- 1. Remplacez 'VOTRE_URL_WEBHOOK_N8N_ICI' par votre vraie URL n8n
--    Exemple: 'https://votre-instance.app.n8n.cloud/webhook/nouveau-rendez-vous'

-- 2. Exécutez ce script dans Supabase SQL Editor

-- 3. Testez en créant un rendez-vous dans votre app

-- 4. Vérifiez dans n8n que le webhook a été reçu

-- ========================================
-- VÉRIFICATION
-- ========================================

-- Vérifier que le trigger existe
SELECT 
  trigger_name, 
  event_manipulation, 
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name IN ('on_appointment_created', 'on_appointment_updated');

-- Vérifier que l'extension HTTP est active
SELECT * FROM pg_extension WHERE extname = 'http';

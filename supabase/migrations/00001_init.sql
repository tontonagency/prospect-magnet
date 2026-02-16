-- ProspectMagnet - Migration initiale
-- Toutes les tables pour le dashboard de prospection LinkedIn

-- ============================================
-- Table: prospects (table centrale)
-- ============================================
CREATE TABLE prospects (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  linkedin_url    TEXT NOT NULL UNIQUE,
  email           TEXT,
  phone           TEXT,
  company_name    TEXT,
  company_website TEXT,
  job_title       TEXT,
  industry        TEXT,
  company_size    TEXT,
  location        TEXT,
  headline        TEXT,
  bio             TEXT,
  experience      JSONB,
  recent_posts    JSONB,
  ai_score        INTEGER CHECK (ai_score >= 0 AND ai_score <= 100),
  ai_reasoning    TEXT,
  ai_pain_points  TEXT[],
  ai_signals      TEXT[],
  ai_recommended_angle TEXT,
  analyzed_at     TIMESTAMPTZ,
  status          TEXT NOT NULL DEFAULT 'imported'
                  CHECK (status IN (
                    'imported', 'analyzed', 'qualified', 'disqualified',
                    'connection_sent', 'connected', 'message_sent',
                    'in_conversation', 'meeting_booked', 'lost'
                  )),
  connection_sent_at  TIMESTAMPTZ,
  connected_at        TIMESTAMPTZ,
  first_message_at    TIMESTAMPTZ,
  last_activity_at    TIMESTAMPTZ,
  notes               TEXT,
  tags                TEXT[],
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  batch_id        TEXT
);

CREATE INDEX idx_prospects_status ON prospects(status);
CREATE INDEX idx_prospects_score ON prospects(ai_score DESC);
CREATE INDEX idx_prospects_created ON prospects(created_at DESC);

-- ============================================
-- Table: messages
-- ============================================
CREATE TABLE messages (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  prospect_id     UUID NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
  message_type    TEXT NOT NULL CHECK (message_type IN (
    'connection_note', 'intro', 'followup_1', 'followup_2', 'followup_3', 'reply', 'custom'
  )),
  content         TEXT NOT NULL,
  direction       TEXT NOT NULL DEFAULT 'outbound' CHECK (direction IN ('outbound', 'inbound')),
  status          TEXT NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft', 'approved', 'sent', 'replied')),
  sent_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_prospect ON messages(prospect_id);
CREATE INDEX idx_messages_status ON messages(status);

-- ============================================
-- Table: conversations
-- ============================================
CREATE TABLE conversations (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  prospect_id     UUID NOT NULL UNIQUE REFERENCES prospects(id) ON DELETE CASCADE,
  status          TEXT NOT NULL DEFAULT 'active'
                  CHECK (status IN (
                    'active', 'waiting_reply', 'to_followup',
                    'meeting_proposed', 'meeting_booked', 'closed', 'lost'
                  )),
  followup_count  INTEGER DEFAULT 0,
  max_followups   INTEGER DEFAULT 3,
  next_action_at  TIMESTAMPTZ,
  meeting_date    TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_next_action ON conversations(next_action_at);

-- ============================================
-- Table: icp_config
-- ============================================
CREATE TABLE icp_config (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name            TEXT NOT NULL DEFAULT 'Default',
  is_active       BOOLEAN DEFAULT TRUE,
  target_sectors      TEXT[] DEFAULT '{}',
  target_company_sizes TEXT[] DEFAULT '{}',
  target_job_titles   TEXT[] DEFAULT '{}',
  target_regions      TEXT[] DEFAULT '{}',
  pain_points         TEXT[] DEFAULT '{}',
  buying_signals      TEXT[] DEFAULT '{}',
  disqualifiers       TEXT[] DEFAULT '{}',
  product_description TEXT,
  value_proposition   TEXT,
  min_score           INTEGER DEFAULT 80,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ICP par defaut
INSERT INTO icp_config (name, is_active, target_sectors, target_job_titles, pain_points, value_proposition, min_score)
VALUES (
  'Default',
  TRUE,
  ARRAY['SaaS', 'E-commerce', 'Agence'],
  ARRAY['CEO', 'Fondateur', 'Directeur Commercial', 'Head of Sales', 'VP Sales'],
  ARRAY['Pas assez de leads qualifies', 'Trop de temps passe en prospection manuelle', 'Taux de reponse faible sur LinkedIn'],
  'Generez 8-15 RDV qualifies par semaine sans qualification manuelle',
  80
);

-- ============================================
-- Table: prompt_templates
-- ============================================
CREATE TABLE prompt_templates (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (category IN ('analysis', 'messaging', 'conversation')),
  content         TEXT NOT NULL,
  description     TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Prompts par defaut
INSERT INTO prompt_templates (slug, name, category, content, description) VALUES
(
  'analyze_prospect',
  'Analyse de prospect',
  'analysis',
  'Tu es un expert en qualification de leads B2B. Analyse ce profil LinkedIn et donne un score de 0 a 100 base sur notre ICP.

Profil:
- Nom: {{first_name}} {{last_name}}
- Poste: {{job_title}}
- Entreprise: {{company_name}}
- Secteur: {{industry}}
- Headline: {{headline}}
- Bio: {{bio}}

Notre ICP:
{{icp_context}}

Reponds en JSON:
{
  "score": <0-100>,
  "reasoning": "<explication du score>",
  "pain_points": ["<pain point 1>", ...],
  "signals": ["<signal 1>", ...],
  "recommendation": "qualified|disqualified|needs_review",
  "suggested_angle": "<angle d approche recommande>"
}',
  'Prompt pour analyser et scorer un prospect par rapport a l ICP'
),
(
  'message_intro',
  'Message d''introduction',
  'messaging',
  'Tu es un expert en copywriting LinkedIn B2B. Genere un message d''introduction personnalise pour ce prospect.

Profil:
- Prenom: {{first_name}}
- Poste: {{job_title}}
- Entreprise: {{company_name}}
- Pain points detectes: {{pain_points}}
- Signaux: {{signals}}
- Angle recommande: {{recommended_angle}}

Regles:
- 80-120 mots maximum
- Fait reference a un element REEL du profil
- Mentionne subtilement un pain point
- Pique la curiosite sans pitcher
- Ton naturel et conversationnel
- Ne pas donner de signe de vente
- Objectif: obtenir une reponse pour creer une relation

Genere UNIQUEMENT le message, rien d''autre.',
  'Template pour generer le premier message personnalise'
),
(
  'followup_1',
  'Relance 1',
  'messaging',
  'Genere un premier message de relance pour ce prospect qui n''a pas repondu a notre message initial.

Profil: {{first_name}} {{last_name}} - {{job_title}} chez {{company_name}}
Message initial envoye: {{previous_message}}

Regles:
- Court (40-60 mots)
- Apporter de la valeur (stat, insight, question)
- Ne pas etre insistant
- Naturel et leger

Genere UNIQUEMENT le message.',
  'Template pour la premiere relance'
),
(
  'followup_2',
  'Relance 2',
  'messaging',
  'Genere un deuxieme message de relance. Le prospect n''a toujours pas repondu.

Profil: {{first_name}} - {{job_title}} chez {{company_name}}
Messages precedents: {{previous_messages}}

Regles:
- Tres court (30-50 mots)
- Angle different des precedents messages
- Apporter une micro-valeur ou poser une question simple
- Rester professionnel et decontracte

Genere UNIQUEMENT le message.',
  'Template pour la deuxieme relance'
),
(
  'followup_3',
  'Relance 3 (derniere)',
  'messaging',
  'Genere un dernier message de relance. C''est la derniere tentative.

Profil: {{first_name}} - {{job_title}} chez {{company_name}}
Messages precedents: {{previous_messages}}

Regles:
- Ultra court (20-40 mots)
- Message de cloture bienveillant
- Laisser la porte ouverte
- Pas de pression

Genere UNIQUEMENT le message.',
  'Template pour la derniere relance'
),
(
  'conversation_reply',
  'Reponse conversation',
  'conversation',
  'Tu es un SDR senior qui gere une conversation LinkedIn. Le prospect a repondu.

Profil prospect:
- Prenom: {{first_name}}
- Poste: {{job_title}}
- Entreprise: {{company_name}}
- Score ICP: {{ai_score}}/100
- Pain points: {{pain_points}}

Historique conversation:
{{conversation_history}}

Sa derniere reponse: "{{last_reply}}"

Regles:
- Matche son niveau d''energie
- Reponds a ses questions directement
- Effet miroir: rebondir sur ses reponses
- Ne force jamais l''etape suivante
- Si qualifie et interet confirme: propose un call de 20-30 min gratuit
- Ne jamais mentionner de prix
- Objectif: pre-qualifier, PAS closer

Genere UNIQUEMENT ta reponse.',
  'Template pour repondre dans une conversation active'
);

-- ============================================
-- Table: settings
-- ============================================
CREATE TABLE settings (
  key             TEXT PRIMARY KEY,
  value           JSONB NOT NULL,
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO settings (key, value) VALUES
  ('delay_after_connect_hours', '24'),
  ('delay_followup_1_days', '3'),
  ('delay_followup_2_days', '5'),
  ('delay_followup_3_days', '7'),
  ('daily_connection_limit', '25'),
  ('daily_message_limit', '50');

-- ============================================
-- Trigger: updated_at auto
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_prospects_updated BEFORE UPDATE ON prospects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_conversations_updated BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_icp_updated BEFORE UPDATE ON icp_config
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_prompts_updated BEFORE UPDATE ON prompt_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

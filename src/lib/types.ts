export type ProspectStatus =
  | "imported"
  | "analyzed"
  | "qualified"
  | "disqualified"
  | "connection_sent"
  | "connected"
  | "message_sent"
  | "in_conversation"
  | "meeting_booked"
  | "lost";

export type MessageType =
  | "connection_note"
  | "intro"
  | "followup_1"
  | "followup_2"
  | "followup_3"
  | "reply"
  | "custom";

export type MessageDirection = "outbound" | "inbound";
export type MessageStatus = "draft" | "approved" | "sent" | "replied";

export type ConversationStatus =
  | "active"
  | "waiting_reply"
  | "to_followup"
  | "meeting_proposed"
  | "meeting_booked"
  | "closed"
  | "lost";

export type PromptCategory = "analysis" | "messaging" | "conversation";

export interface Prospect {
  id: string;
  first_name: string;
  last_name: string;
  linkedin_url: string;
  email: string | null;
  phone: string | null;
  company_name: string | null;
  company_website: string | null;
  job_title: string | null;
  industry: string | null;
  company_size: string | null;
  location: string | null;
  headline: string | null;
  bio: string | null;
  experience: Record<string, unknown>[] | null;
  recent_posts: Record<string, unknown>[] | null;
  ai_score: number | null;
  ai_reasoning: string | null;
  ai_pain_points: string[] | null;
  ai_signals: string[] | null;
  ai_recommended_angle: string | null;
  analyzed_at: string | null;
  status: ProspectStatus;
  connection_sent_at: string | null;
  connected_at: string | null;
  first_message_at: string | null;
  last_activity_at: string | null;
  notes: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  batch_id: string | null;
}

export interface Message {
  id: string;
  prospect_id: string;
  message_type: MessageType;
  content: string;
  direction: MessageDirection;
  status: MessageStatus;
  sent_at: string | null;
  created_at: string;
  prospect?: Prospect;
}

export interface Conversation {
  id: string;
  prospect_id: string;
  status: ConversationStatus;
  followup_count: number;
  max_followups: number;
  next_action_at: string | null;
  meeting_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  prospect?: Prospect;
  messages?: Message[];
}

export interface ICPConfig {
  id: string;
  name: string;
  is_active: boolean;
  target_sectors: string[];
  target_company_sizes: string[];
  target_job_titles: string[];
  target_regions: string[];
  pain_points: string[];
  buying_signals: string[];
  disqualifiers: string[];
  product_description: string | null;
  value_proposition: string | null;
  min_score: number;
  created_at: string;
  updated_at: string;
}

export interface PromptTemplate {
  id: string;
  slug: string;
  name: string;
  category: PromptCategory;
  content: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Setting {
  key: string;
  value: unknown;
  updated_at: string;
}

// Pipeline stats
export interface PipelineStats {
  status: ProspectStatus;
  count: number;
  label: string;
  color: string;
}

// Dashboard stats
export interface DashboardStats {
  total_prospects: number;
  qualified: number;
  response_rate: number;
  meetings_booked: number;
  messages_sent: number;
  conversations_active: number;
}

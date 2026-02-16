"use client";

import { useState } from "react";
import {
  Save,
  FileText,
  Clock,
  Target,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Timer,
  Gauge,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

// ─── Category config (used for prompt cards) ─────────────────
const PROMPT_CATEGORY_CONFIG: Record<
  string,
  { label: string; color: string; bgColor: string; borderColor: string; icon: typeof Sparkles }
> = {
  analysis: {
    label: "Analyse",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-l-blue-500",
    icon: Target,
  },
  messaging: {
    label: "Messaging",
    color: "text-violet-400",
    bgColor: "bg-violet-500/10",
    borderColor: "border-l-violet-500",
    icon: Sparkles,
  },
  conversation: {
    label: "Conversation",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-l-emerald-500",
    icon: Zap,
  },
};

// ─── Types ───────────────────────────────────────────────────

interface ICPConfig {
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
}

interface PromptTemplate {
  id: string;
  slug: string;
  name: string;
  category: string;
  content: string;
  description: string | null;
  is_active: boolean;
}

interface SettingItem {
  key: string;
  value: unknown;
}

interface SettingsTabsProps {
  icpConfig: ICPConfig | null;
  prompts: PromptTemplate[];
  settings: SettingItem[];
}

// ─── ICP Tab ─────────────────────────────────────────────────

interface ICPFormState {
  target_sectors: string;
  target_company_sizes: string;
  target_job_titles: string;
  target_regions: string;
  pain_points: string;
  buying_signals: string;
  disqualifiers: string;
  product_description: string;
  value_proposition: string;
  min_score: number;
}

function buildICPFormState(config: ICPConfig | null): ICPFormState {
  if (!config) {
    return {
      target_sectors: "",
      target_company_sizes: "",
      target_job_titles: "",
      target_regions: "",
      pain_points: "",
      buying_signals: "",
      disqualifiers: "",
      product_description: "",
      value_proposition: "",
      min_score: 60,
    };
  }
  return {
    target_sectors: config.target_sectors.join("\n"),
    target_company_sizes: config.target_company_sizes.join("\n"),
    target_job_titles: config.target_job_titles.join("\n"),
    target_regions: config.target_regions.join("\n"),
    pain_points: config.pain_points.join("\n"),
    buying_signals: config.buying_signals.join("\n"),
    disqualifiers: config.disqualifiers.join("\n"),
    product_description: config.product_description ?? "",
    value_proposition: config.value_proposition ?? "",
    min_score: config.min_score,
  };
}

function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

const ICP_TEXTAREA_FIELDS: {
  key: keyof Pick<
    ICPFormState,
    | "target_sectors"
    | "target_company_sizes"
    | "target_job_titles"
    | "target_regions"
    | "pain_points"
    | "buying_signals"
    | "disqualifiers"
  >;
  label: string;
  hint: string;
  placeholder: string;
}[] = [
  {
    key: "target_sectors",
    label: "Secteurs cibles",
    hint: "Les industries que vous ciblez",
    placeholder: "SaaS\nFintech\nE-commerce",
  },
  {
    key: "target_company_sizes",
    label: "Tailles d'entreprise",
    hint: "Fourchettes d'effectifs vises",
    placeholder: "11-50\n51-200\n201-500",
  },
  {
    key: "target_job_titles",
    label: "Postes cibles",
    hint: "Titres de postes de vos decideurs",
    placeholder: "CEO\nCTO\nVP Engineering",
  },
  {
    key: "target_regions",
    label: "Regions cibles",
    hint: "Zones geographiques prioritaires",
    placeholder: "France\nBelgique\nSuisse",
  },
  {
    key: "pain_points",
    label: "Points de douleur",
    hint: "Problemes rencontres par vos cibles",
    placeholder: "Difficulte a recruter\nCroissance lente",
  },
  {
    key: "buying_signals",
    label: "Signaux d'achat",
    hint: "Indices qu'un prospect est pret",
    placeholder: "Levee de fonds recente\nRecrutement actif",
  },
  {
    key: "disqualifiers",
    label: "Criteres de disqualification",
    hint: "Signaux eliminatoires",
    placeholder: "Trop petite equipe\nPas de budget",
  },
];

function ICPTab({ icpConfig }: { icpConfig: ICPConfig | null }) {
  const [form, setForm] = useState<ICPFormState>(() => buildICPFormState(icpConfig));
  const [isSaving, setIsSaving] = useState(false);

  function updateField(key: keyof ICPFormState, value: string | number) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    if (!icpConfig) {
      toast.error("Aucune configuration ICP trouvee");
      return;
    }
    setIsSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("icp_config")
        .update({
          target_sectors: splitLines(form.target_sectors),
          target_company_sizes: splitLines(form.target_company_sizes),
          target_job_titles: splitLines(form.target_job_titles),
          target_regions: splitLines(form.target_regions),
          pain_points: splitLines(form.pain_points),
          buying_signals: splitLines(form.buying_signals),
          disqualifiers: splitLines(form.disqualifiers),
          product_description: form.product_description || null,
          value_proposition: form.value_proposition || null,
          min_score: form.min_score,
        })
        .eq("id", icpConfig.id);

      if (error) throw error;
      toast.success("Configuration ICP sauvegardee");
    } catch {
      toast.error("Erreur lors de la sauvegarde de l'ICP");
    } finally {
      setIsSaving(false);
    }
  }

  if (!icpConfig) {
    return (
      <Card className="border-dashed border-violet-500/20 bg-violet-500/[0.03]">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-500/10 mb-4">
            <Target className="size-8 text-violet-400/60" />
          </div>
          <p className="text-muted-foreground font-semibold text-lg">
            Aucune configuration ICP trouvee
          </p>
          <p className="text-sm text-muted-foreground/60 mt-1.5 max-w-sm text-center">
            Creez une configuration ICP pour definir votre profil client ideal et commencer a qualifier vos prospects
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Array fields */}
      <div>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
            <Target className="size-4 text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Criteres de ciblage</h3>
            <p className="text-xs text-muted-foreground">Un element par ligne pour chaque champ</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ICP_TEXTAREA_FIELDS.map(({ key, label, hint, placeholder }) => (
            <div key={key} className="group space-y-2.5">
              <div>
                <Label className="text-sm font-medium text-foreground/90">{label}</Label>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">{hint}</p>
              </div>
              <Textarea
                value={form[key]}
                onChange={(e) => updateField(key, e.target.value)}
                placeholder={placeholder}
                rows={4}
                className="resize-y bg-background/50 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 transition-colors placeholder:text-muted-foreground/30 text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      <Separator className="bg-border/40" />

      {/* Text fields */}
      <div>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10">
            <FileText className="size-4 text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Offre & proposition de valeur</h3>
            <p className="text-xs text-muted-foreground">Decrivez ce que vous proposez</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2.5">
            <Label className="text-sm font-medium text-foreground/90">Description du produit</Label>
            <Textarea
              value={form.product_description}
              onChange={(e) => updateField("product_description", e.target.value)}
              placeholder="Decrivez votre produit ou service..."
              rows={4}
              className="resize-y bg-background/50 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 transition-colors placeholder:text-muted-foreground/30 text-sm"
            />
          </div>
          <div className="space-y-2.5">
            <Label className="text-sm font-medium text-foreground/90">Proposition de valeur</Label>
            <Textarea
              value={form.value_proposition}
              onChange={(e) => updateField("value_proposition", e.target.value)}
              placeholder="Quelle valeur apportez-vous..."
              rows={4}
              className="resize-y bg-background/50 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 transition-colors placeholder:text-muted-foreground/30 text-sm"
            />
          </div>
        </div>
      </div>

      <Separator className="bg-border/40" />

      {/* Min score */}
      <div>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10">
            <Gauge className="size-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Seuil de qualification</h3>
            <p className="text-xs text-muted-foreground">Score minimum pour considerer un prospect comme qualifie</p>
          </div>
        </div>

        <div className="flex items-center gap-4 max-w-xs">
          <Input
            type="number"
            min={0}
            max={100}
            value={form.min_score}
            onChange={(e) => updateField("min_score", parseInt(e.target.value, 10) || 0)}
            className="bg-background/50 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 text-lg font-semibold text-center w-24"
          />
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
            <AlertTriangle className="size-3.5" />
            Les prospects en dessous seront disqualifies
          </div>
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all duration-200 px-6"
        >
          <Save className="size-4" />
          {isSaving ? "Sauvegarde..." : "Sauvegarder l'ICP"}
        </Button>
      </div>
    </div>
  );
}

// ─── Prompts Tab ─────────────────────────────────────────────

function PromptsTab({ prompts }: { prompts: PromptTemplate[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editContents, setEditContents] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  function toggleExpand(promptId: string, currentContent: string) {
    if (expandedId === promptId) {
      setExpandedId(null);
    } else {
      setExpandedId(promptId);
      if (!(promptId in editContents)) {
        setEditContents((prev) => ({ ...prev, [promptId]: currentContent }));
      }
    }
  }

  async function handleSavePrompt(promptId: string) {
    const content = editContents[promptId];
    if (content === undefined) return;

    setSavingId(promptId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("prompt_templates")
        .update({ content })
        .eq("id", promptId);

      if (error) throw error;
      toast.success("Prompt sauvegarde");
    } catch {
      toast.error("Erreur lors de la sauvegarde du prompt");
    } finally {
      setSavingId(null);
    }
  }

  if (prompts.length === 0) {
    return (
      <Card className="border-dashed border-violet-500/20 bg-violet-500/[0.03]">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-500/10 mb-4">
            <FileText className="size-8 text-violet-400/60" />
          </div>
          <p className="text-muted-foreground font-semibold text-lg">Aucun prompt configure</p>
          <p className="text-sm text-muted-foreground/60 mt-1.5 max-w-sm text-center">
            Les templates de prompts apparaitront ici une fois configures dans votre systeme
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in">
      {prompts.map((prompt) => {
        const catConfig = PROMPT_CATEGORY_CONFIG[prompt.category] ?? {
          label: prompt.category,
          color: "text-gray-400",
          bgColor: "bg-gray-500/10",
          borderColor: "border-l-gray-500",
          icon: FileText,
        };
        const isExpanded = expandedId === prompt.id;
        const CategoryIcon = catConfig.icon;

        return (
          <Card
            key={prompt.id}
            className={`border-l-[3px] ${catConfig.borderColor} transition-all duration-200 hover:shadow-md hover:shadow-black/20 ${
              isExpanded ? "ring-1 ring-violet-500/20 shadow-md shadow-black/20" : ""
            }`}
          >
            <CardHeader
              className="cursor-pointer select-none group"
              onClick={() => toggleExpand(prompt.id, prompt.content)}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-wrap min-w-0">
                  <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${catConfig.bgColor}`}>
                    <CategoryIcon className={`size-4 ${catConfig.color}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-base font-semibold truncate">{prompt.name}</CardTitle>
                      <Badge
                        variant="secondary"
                        className={`${catConfig.bgColor} ${catConfig.color} border-0 text-[11px] font-medium`}
                      >
                        {catConfig.label}
                      </Badge>
                      {!prompt.is_active && (
                        <Badge variant="secondary" className="bg-gray-500/10 text-gray-500 border-0 text-[11px]">
                          Inactif
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className={`flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground/50 group-hover:text-muted-foreground transition-all duration-200 ${
                    isExpanded ? "bg-violet-500/10 text-violet-400" : "group-hover:bg-accent"
                  }`}
                >
                  {isExpanded ? (
                    <ChevronDown className="size-4" />
                  ) : (
                    <ChevronRight className="size-4" />
                  )}
                </div>
              </div>
              {prompt.description && (
                <CardDescription className="ml-11 text-muted-foreground/60">
                  {prompt.description}
                </CardDescription>
              )}
            </CardHeader>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <CardContent className="space-y-4 pt-0">
                  <Separator className="bg-border/40" />
                  <Textarea
                    value={editContents[prompt.id] ?? prompt.content}
                    onChange={(e) =>
                      setEditContents((prev) => ({
                        ...prev,
                        [prompt.id]: e.target.value,
                      }))
                    }
                    rows={12}
                    className="resize-y font-mono text-sm bg-background/70 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 placeholder:text-muted-foreground/30"
                  />
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => handleSavePrompt(prompt.id)}
                      disabled={savingId === prompt.id}
                      className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all duration-200"
                    >
                      <Save className="size-4" />
                      {savingId === prompt.id ? "Sauvegarde..." : "Sauvegarder"}
                    </Button>
                  </div>
                </CardContent>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ─── Timings Tab ─────────────────────────────────────────────

function isTimingSetting(key: string): boolean {
  return key.includes("delay") || key.includes("limit");
}

function formatSettingLabel(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getTimingIcon(key: string) {
  if (key.includes("delay")) return Timer;
  if (key.includes("limit")) return Gauge;
  return Clock;
}

function TimingsTab({ settings }: { settings: SettingItem[] }) {
  const timingSettings = settings.filter((s) => isTimingSetting(s.key));
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const s of timingSettings) {
      init[s.key] = String(s.value ?? "");
    }
    return init;
  });
  const [savingKey, setSavingKey] = useState<string | null>(null);

  async function handleSave(settingKey: string) {
    setSavingKey(settingKey);
    try {
      const newValue = parseInt(values[settingKey], 10);
      if (isNaN(newValue)) {
        toast.error("Veuillez entrer un nombre valide");
        return;
      }

      const supabase = createClient();
      const { error } = await supabase
        .from("settings")
        .update({ value: newValue })
        .eq("key", settingKey);

      if (error) throw error;
      toast.success("Parametre sauvegarde");
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSavingKey(null);
    }
  }

  if (timingSettings.length === 0) {
    return (
      <Card className="border-dashed border-violet-500/20 bg-violet-500/[0.03]">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-500/10 mb-4">
            <Clock className="size-8 text-violet-400/60" />
          </div>
          <p className="text-muted-foreground font-semibold text-lg">Aucun parametre de timing</p>
          <p className="text-sm text-muted-foreground/60 mt-1.5 max-w-sm text-center">
            Les parametres de delais et limites apparaitront ici
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
          <Timer className="size-4 text-violet-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Delais & limites</h3>
          <p className="text-xs text-muted-foreground">Configurez les intervalles et seuils du systeme</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {timingSettings.map((setting) => {
          const SettingIcon = getTimingIcon(setting.key);
          const isSavingThis = savingKey === setting.key;

          return (
            <Card
              key={setting.key}
              className="group transition-all duration-200 hover:shadow-md hover:shadow-black/20 hover:border-violet-500/20"
            >
              <CardContent className="py-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 group-hover:bg-violet-500/15 transition-colors">
                    <SettingIcon className="size-4 text-violet-400" />
                  </div>
                  <Label className="text-sm font-medium text-foreground/90 leading-snug pt-1.5">
                    {formatSettingLabel(setting.key)}
                  </Label>
                </div>
                <div className="flex items-center gap-2.5">
                  <Input
                    type="number"
                    value={values[setting.key] ?? ""}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [setting.key]: e.target.value }))
                    }
                    className="bg-background/50 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 text-sm font-medium"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleSave(setting.key)}
                    disabled={isSavingThis}
                    className="shrink-0 h-9 w-9 p-0 hover:bg-violet-500/10 hover:text-violet-400 transition-colors"
                  >
                    <Save className={`size-4 ${isSavingThis ? "animate-pulse" : ""}`} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────

export function SettingsTabs({ icpConfig, prompts, settings }: SettingsTabsProps) {
  return (
    <Tabs defaultValue="icp" className="space-y-6">
      <TabsList className="bg-card border border-border/60 p-1 h-auto gap-1">
        <TabsTrigger
          value="icp"
          className="gap-2 px-4 py-2.5 data-[state=active]:bg-violet-500/15 data-[state=active]:text-violet-300 data-[state=active]:shadow-none rounded-lg transition-all duration-200"
        >
          <Target className="size-4" />
          <span className="font-medium">ICP</span>
        </TabsTrigger>
        <TabsTrigger
          value="prompts"
          className="gap-2 px-4 py-2.5 data-[state=active]:bg-violet-500/15 data-[state=active]:text-violet-300 data-[state=active]:shadow-none rounded-lg transition-all duration-200"
        >
          <FileText className="size-4" />
          <span className="font-medium">Prompts</span>
        </TabsTrigger>
        <TabsTrigger
          value="timings"
          className="gap-2 px-4 py-2.5 data-[state=active]:bg-violet-500/15 data-[state=active]:text-violet-300 data-[state=active]:shadow-none rounded-lg transition-all duration-200"
        >
          <Clock className="size-4" />
          <span className="font-medium">Timings</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="icp">
        <ICPTab icpConfig={icpConfig} />
      </TabsContent>

      <TabsContent value="prompts">
        <PromptsTab prompts={prompts} />
      </TabsContent>

      <TabsContent value="timings">
        <TimingsTab settings={settings} />
      </TabsContent>
    </Tabs>
  );
}

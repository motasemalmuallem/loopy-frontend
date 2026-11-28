import { useEffect, useState } from "react";
import { Settings, Save } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { PageFrame } from "../../../ui/page-frame";
import { PageHeader } from "../../../ui/page-header";
import { ContentPanel } from "../../../ui/content-panel";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import { Switch } from "../../../ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs";
import { ConfirmationDialog } from "../../../ui/confirmation-dialog";
import { QueryState } from "../../../admin/Records";
import { getDashboardDirection } from "../../../dashboard-sections";
import { loadSettings, saveSettings, validSection } from "../api/settings";
import { SettingsCatalog } from "../components/SettingsCatalog";

const sections = {
  general: "عام",
  marketplace: "السوق",
  sizes: "المقاسات",
  family: "خدمات العائلة",
  delivery: "التوصيل",
  points: "النقاط",
};
const queryKey = ["admin", "system-settings"];

function SectionForm({ section, value, sizes, onChange, dir }) {
  if (section === "general") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["name", "اسم المنصة", "text"],
          ["email", "بريد الدعم", "email"],
          ["phone", "هاتف الدعم", "tel"],
        ].map(([key, label, type]) => (
          <label className="grid gap-1 text-label" key={key}>
            {label}
            <Input
              type={type}
              dir={type === "text" ? undefined : "ltr"}
              value={value[key]}
              onChange={(event) =>
                onChange({ ...value, [key]: event.target.value })
              }
            />
          </label>
        ))}
        <div className="grid gap-1 text-label">
          <label htmlFor="default-language">اللغة الافتراضية</label>
          <Select
            dir={dir}
            value={value.language}
            onValueChange={(language) => onChange({ ...value, language })}
          >
            <SelectTrigger id="default-language" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ar">العربية</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  }
  if (section === "marketplace") {
    return (
      <label className="flex items-center gap-3 text-label">
        <Switch
          checked={value.approval}
          onCheckedChange={(approval) => onChange({ approval })}
        />
        اشتراط مراجعة المنتجات قبل نشرها
      </label>
    );
  }
  if (section === "family") {
    return ["plans", "rentals"].map((kind) => (
      <SettingsCatalog
        key={kind}
        kind={kind}
        title={kind === "plans" ? "خطط الاشتراك" : "إيجار المناسبات"}
        rows={value[kind]}
        sizes={sizes}
        dir={dir}
        validate={(rows) => validSection(section, { ...value, [kind]: rows })}
        onChange={(rows) => onChange({ ...value, [kind]: rows })}
      />
    ));
  }
  return (
    <SettingsCatalog
      kind={section}
      title={section === "sizes" ? "دليل المقاسات" : "مدن التوصيل"}
      rows={value}
      dir={dir}
      validate={(rows) => validSection(section, rows)}
      onChange={onChange}
    />
  );
}

export default function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(null);
  const [nextTab, setNextTab] = useState(null);
  const client = useQueryClient();
  const query = useQuery({ queryKey, queryFn: loadSettings });
  const tab = params.get("tab");
  const section = Object.hasOwn(sections, tab) ? tab : "general";
  const saved = query.data?.[section];
  const value = draft?.section === section ? draft.value : saved;
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  const valid = Boolean(value && validSection(section, value));
  const dir = getDashboardDirection();
  const mutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: (data) => {
      client.setQueryData(queryKey, data);
      setDraft(null);
      toast.success("تم حفظ التغييرات");
    },
    onError: () => toast.error("تعذّر حفظ التغييرات"),
  });

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function moveTo(tab) {
    setDraft(null);
    mutation.reset();
    setParams({ tab });
  }

  return (
    <PageFrame dir={dir}>
      <PageHeader
        divided
        title="إعدادات النظام"
        icon={Settings}
        breadcrumbs={[{ label: "لوحة الإدارة", to: "/admin" }]}
      />
      <ContentPanel animated>
        {!query.data ? (
          <QueryState query={query} />
        ) : (
          <Tabs
            dir={dir}
            value={section}
            onValueChange={(tab) => (dirty ? setNextTab(tab) : moveTo(tab))}
          >
            <TabsList
              aria-label="أقسام الإعدادات"
              className="h-auto! max-w-full flex-wrap"
            >
              {Object.entries(sections).map(([key, label]) => (
                <TabsTrigger
                  disabled={mutation.isPending}
                  key={key}
                  value={key}
                >
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent
              key={section}
              value={section}
              className="min-w-0 space-y-5 pt-4"
            >
              {section === "points" ? (
                <p className="text-muted-foreground">
                  إعدادات النقاط للعرض فقط إلى حين اعتماد السياسات المالية وعقد
                  الواجهة الخلفية.
                </p>
              ) : (
                <>
                  <fieldset
                    disabled={mutation.isPending}
                    className="min-w-0 space-y-5"
                  >
                    <SectionForm
                      section={section}
                      value={value}
                      sizes={query.data.sizes}
                      onChange={(value) => setDraft({ section, value })}
                      dir={dir}
                    />
                  </fieldset>
                  <div className="flex flex-wrap items-center gap-3 border-t pt-4">
                    <Button
                      icon={Save}
                      loading={mutation.isPending}
                      disabled={!dirty || !valid}
                      onClick={() => mutation.mutate({ section, value })}
                    >
                      حفظ التغييرات
                    </Button>
                    {dirty && (
                      <p
                        role="status"
                        className="text-sm text-muted-foreground"
                      >
                        {valid
                          ? "لديك تغييرات غير محفوظة."
                          : "صحّح القيم غير الصالحة قبل الحفظ."}
                      </p>
                    )}
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        )}
      </ContentPanel>
      <ConfirmationDialog
        open={Boolean(nextTab)}
        onOpenChange={(open) => {
          if (!open) setNextTab(null);
        }}
        dir={dir}
        title="تجاهل التغييرات غير المحفوظة؟"
        description="سيؤدي الانتقال إلى فقدان تعديلات هذا القسم."
        confirmLabel="تجاهل التغييرات"
        onConfirm={() => moveTo(nextTab)}
      />
    </PageFrame>
  );
}

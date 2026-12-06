import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { useEffect, useState } from "react";
import { Coins, Link2, MapPin, Ruler, Settings, Save } from "lucide-react";
import {
  sectionTabsLabelClass,
  sectionTabsListClass,
  sectionTabsTriggerClass,
} from "@/features/dashboard/ui/section-tab-styles.js";
import { cn } from "@/lib/cn.js";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { PageFrame } from "../../../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../../../shared/components/ui/page-header";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import { Button } from "../../../../../shared/components/ui/button";
import { Input } from "../../../../../shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../shared/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../../../shared/components/ui/tabs";
import { ConfirmationDialog } from "../../../../../shared/components/ui/confirmation-dialog";
import { QueryState } from "@/features/dashboard/components/Records";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { useSaveSettings, useSettings } from "../hooks/useSettings";
import { validSection } from "../schemas/settings.schema";
import { PointsSettings } from "../components/PointsSettings";
import { TopupReview } from "../components/TopupReview";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { SettingsCatalog } from "../components/SettingsCatalog";
import { ContactLinksSettings } from "../components/ContactLinksSettings";

const sections = {
  general: "عام",
  sizes: "المقاسات",
  delivery: "نقاط الاستلام",
  points: "النقاط",
  contacts: "روابط التواصل",
};
const sectionIcons = {
  general: Settings,
  sizes: Ruler,
  delivery: MapPin,
  points: Coins,
  contacts: Link2,
};

function SectionForm({
  section,
  value,
  sizes,
  onChange,
  dir,
  disabled,
  dirty,
  onToggleEnabled,
  toggleEnabledDisabled,
}) {
  if (section === "contacts") {
    return <ContactLinksSettings dir={dir} />;
  }
  if (section === "points") {
    return (
      <PointsSettings
        value={value}
        onChange={onChange}
        disabled={disabled}
        dirty={dirty}
      />
    );
  }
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
      title={section === "sizes" ? "دليل المقاسات" : "دليل نقاط الاستلام"}
      rows={value}
      dir={dir}
      validate={(rows) => validSection(section, rows)}
      onChange={onChange}
      onToggleEnabled={onToggleEnabled}
      toggleEnabledDisabled={toggleEnabledDisabled}
    />
  );
}

export default function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(null);
  const [nextTab, setNextTab] = useState(null);
  const query = useSettings();
  const tab = params.get("tab");
  const section = Object.hasOwn(sections, tab) ? tab : "general";
  const saved = query.data?.[section];
  const value = draft?.section === section ? draft.value : saved;
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  const valid = Boolean(value && validSection(section, value));
  const dir = getDashboardDirection();
  const mutation = useSaveSettings();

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

  function toggleEnabled(id, enabled) {
    if (
      !["sizes", "delivery"].includes(section) ||
      dirty ||
      mutation.isPending ||
      !saved
    )
      return;
    const label = section === "sizes" ? "المقاس" : "نقطة الاستلام";
    mutation.mutate(
      {
        section,
        previous: saved,
        value: saved.map((row) => (row.id === id ? { ...row, enabled } : row)),
      },
      {
        onSuccess: () =>
          toast.success(enabled ? `تم تفعيل ${label}` : `تم تعطيل ${label}`),
      },
    );
  }

  return (
    <PageFrame dir={dir}>
      <PageHeader
        divided
        title="إعدادات النظام"
        icon={Settings}
        breadcrumbs={[{ label: "لوحة الإدارة", to: "/admin" }]}
      />
      <DashboardPanel animated>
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
              className={cn(
                sectionTabsListClass,
                "grid-cols-2 sm:grid-cols-3 xl:max-w-3xl xl:grid-cols-5",
              )}
            >
              {Object.entries(sections).map(([key, label]) => {
                const Icon = sectionIcons[key];
                return (
                  <TabsTrigger
                    disabled={mutation.isPending}
                    key={key}
                    value={key}
                    className={sectionTabsTriggerClass}
                  >
                    <Icon aria-hidden="true" />
                    <span className={sectionTabsLabelClass}>{label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
            <TabsContent
              key={section}
              value={section}
              className="min-w-0 space-y-5 pt-4"
            >
              <DashboardSectionHeading
                title={sections[section]}
                description="راجع إعدادات هالقسم واحفظ التغييرات بعد التعديل."
              />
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
                  disabled={mutation.isPending}
                  dirty={dirty}
                  onToggleEnabled={toggleEnabled}
                  toggleEnabledDisabled={dirty || mutation.isPending}
                />
              </fieldset>
              {section !== "contacts" && (
                <div className="flex flex-wrap items-center gap-3 border-t pt-4">
                  <Button
                    icon={Save}
                    loading={mutation.isPending}
                    disabled={!dirty || !valid}
                    onClick={() =>
                      mutation.mutate(
                        { section, value, previous: saved },
                        {
                          onSuccess: () => {
                            setDraft(null);
                            toast.success("تم حفظ التغييرات");
                          },
                        },
                      )
                    }
                  >
                    حفظ التغييرات
                  </Button>
                  {dirty && (
                    <p role="status" className="text-sm text-muted-foreground">
                      {valid
                        ? "لديك تغييرات غير محفوظة."
                        : "صحّح القيم غير الصالحة قبل الحفظ."}
                    </p>
                  )}
                </div>
              )}
              {section === "points" && !isMockMode && <TopupReview dir={dir} />}
            </TabsContent>
          </Tabs>
        )}
      </DashboardPanel>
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

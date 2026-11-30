import { SectionContainer } from "@/shared/components/SectionContainer";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/features/dashboard/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/features/dashboard/ui/dialog";
import { Input } from "@/features/dashboard/ui/input";
import { Form, FormField } from "@/features/dashboard/ui/form";
import { Textarea } from "@/features/dashboard/ui/textarea";
import teddy from "./teddy.svg";

async function saveRequest(event, setSaving) {
  event.preventDefault();
  const form = event.currentTarget;
  const { photo, ...fields } = Object.fromEntries(new FormData(form));
  if (
    ![fields.link, fields.code, fields.details].some((value) => value.trim()) &&
    !photo.size
  ) {
    toast.error("أضف صورة أو رابط أو رقم منتج أو وصف للقطعة.");
    return;
  }
  setSaving(true);
  try {
    const thumbnail = photo.size
      ? await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(photo);
        })
      : "";
    const key = "loopie-requests";
    const requests = JSON.parse(localStorage.getItem(key) ?? "[]");
    const request = {
      ...fields,
      thumbnail,
      photoName: photo.name,
      kind: "طلب قطعة",
      date: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify([request, ...requests]));
    form.reset();
    toast.success("انحفظ طلبك التجريبي بهالمتصفح.");
  } catch {
    toast.error("تعذّر حفظ الطلب. جرّب مرة تانية أو اختار صورة أصغر.");
  } finally {
    setSaving(false);
  }
}

export function RentalRequestBanner() {
  const [saving, setSaving] = useState(false);
  return (
    <SectionContainer
      id="request-piece"
      dir="rtl"
      className="home-section-spacing scroll-mt-20 font-sans lg:scroll-mt-28"
    >
      <div className="grid grid-cols-[90px_1fr] items-center gap-4 rounded-3xl bg-loopie-soft-blue px-5 py-6 text-foreground md:grid-cols-[150px_1fr] md:gap-6 md:p-7 lg:grid-cols-[220px_1fr_auto] lg:gap-10 lg:px-16 lg:py-8">
        <img
          src={teddy}
          alt="لوبي يحتضن دبدوب"
          className="row-span-2 h-36 w-full -rotate-6 object-contain md:h-44 lg:row-span-1 lg:w-44"
        />
        <div>
          <p className="mb-2 text-label text-primary">ببالك شي معيّن؟</p>
          <h2 className="mb-2 text-heading-md lg:text-heading-lg">
            ما لقيت القطعة اللي بدّك ياها؟
          </h2>
          <p className="max-w-md text-sm text-muted-foreground lg:text-base">
            ورجينا شو ببالك! ابعت صورة أو رابط القطعة، ومنشوف إمكانية نشتريها
            ونأجّرك ياها.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="col-start-2 justify-self-start lg:col-start-auto">
              <Plus /> اطلب قطعتك
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>قطعتك على بالنا</DialogTitle>
              <DialogDescription>
                ينحفظ الطلب تجريبياً بهالمتصفح.
              </DialogDescription>
            </DialogHeader>
            <Form onSubmit={(event) => saveRequest(event, setSaving)}>
              <FormField label="اسمك">
                {(id) => <Input id={id} name="name" required />}
              </FormField>
              <FormField label="رقم التواصل">
                {(id) => <Input id={id} name="phone" type="tel" required />}
              </FormField>
              <FormField label="اسم القطعة">
                {(id) => <Input id={id} name="product" required />}
              </FormField>
              <FormField label="العمر / المقاس">
                {(id) => <Input id={id} name="age" required />}
              </FormField>
              <FormField label="رابط المنتج">
                {(id) => <Input id={id} name="link" type="url" />}
              </FormField>
              <FormField label="رقم المنتج">
                {(id) => <Input id={id} name="code" />}
              </FormField>
              <FormField label="صورة القطعة">
                {(id) => (
                  <Input id={id} name="photo" type="file" accept="image/*" />
                )}
              </FormField>
              <FormField label="تفاصيل إضافية">
                {(id) => <Textarea id={id} name="details" rows={3} />}
              </FormField>
              <DialogFooter className="mt-0">
                <Button type="submit" disabled={saving}>
                  {saving ? "عم نحفظ الطلب…" : "احفظ الطلب"}
                </Button>
              </DialogFooter>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </SectionContainer>
  );
}

import { SectionContainer } from "@/shared/components/SectionContainer";
import {
  Hash,
  ImagePlus,
  Link2,
  Phone,
  Plus,
  Ruler,
  Send,
  Shirt,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useAuthStore } from "@/features/auth/authStore";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import { useSession } from "@/features/dashboard/session";
import { Button } from "@/features/dashboard/ui/button";
import {
  Dialog,
  DialogClose,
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
import { submitPieceRequest } from "./api/pieceRequests.js";
import teddy from "./teddy.svg";

export function RentalRequestBanner() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const demoAccount = useSession((state) => state.account);
  const signedIn = !isRestoring && Boolean(accessToken || demoAccount);

  function openRequest() {
    if (signedIn) {
      navigate("/request-piece");
      return;
    }

    navigate("/sign-in?reason=login-required", {
      state: { from: { pathname: "/request-piece" } },
    });
  }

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
        <Button
          type="button"
          disabled={isRestoring}
          onClick={openRequest}
          className="col-start-2 scroll-mt-24 justify-self-start lg:col-start-auto lg:scroll-mt-32"
        >
          <Plus aria-hidden="true" /> اطلب قطعتك
        </Button>
      </div>
    </SectionContainer>
  );
}

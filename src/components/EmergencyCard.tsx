"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Activity, Calendar, Droplets, Phone, Ruler, Scale, ShieldPlus, User } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { paginateCardInstructions } from "@/lib/card-instructions";
import "./emergency-card.css";

export type CardTheme = "midnight" | "daylight" | "ocean";

interface EmergencyData {
  fullName: string;
  bloodGroup: string;
  emergencyPhone: string;
  emergencyName: string;
  allergies?: string[];
  medicalConditions?: string[];
  medications?: string;
  currentMedications?: string[];
  height?: string;
  weight?: string;
  photoUrl?: string;
  publicId?: string;
  dob?: string;
  gender?: string;
}

const formatHeight = (value?: string) => {
  const trimmed = value?.trim();
  if (!trimmed) return "—";
  if (/(cm|ft|in|m|'|\")/i.test(trimmed)) return trimmed;
  const number = Number.parseFloat(trimmed);
  return Number.isNaN(number) ? trimmed : `${trimmed} ${number < 10 ? "ft" : "cm"}`;
};

const formatWeight = (value?: string) => {
  const trimmed = value?.trim();
  if (!trimmed) return "—";
  if (/(kg|lbs?|g)/i.test(trimmed)) return trimmed;
  const number = Number.parseFloat(trimmed);
  return Number.isNaN(number) ? trimmed : `${trimmed} ${number > 300 ? "lbs" : "kg"}`;
};

function CardHeader({ back = false }: { back?: boolean }) {
  return (
    <div className="medical-card-header">
      <div className="medical-card-brand"><Activity size={15} strokeWidth={2.5} aria-hidden="true" /><span>PULSE<span className="medical-card-brand-id">ID</span></span></div>
      <span className="medical-card-header-label">{back ? "MEDICAL DETAILS" : "EMERGENCY MEDICAL CARD"}</span>
      <span className="medical-card-response">FIRST RESPONSE</span>
    </div>
  );
}

function FrontContent({ data, publicUrl, priority }: { data: EmergencyData; publicUrl: string; priority: boolean }) {
  const [imageState, setImageState] = useState<"loading" | "ready" | "error">("loading");
  const allergies = data.allergies?.filter(Boolean) ?? [];
  const conditions = data.medicalConditions?.filter(Boolean) ?? [];

  return (
    <div className="medical-card-content">
      <CardHeader />
      <div className="medical-card-identity">
        <div className="medical-card-photo">
          {data.photoUrl && imageState !== "error" ? (
            <>
              {imageState === "loading" && <div className="medical-card-photo-placeholder" aria-hidden="true"><User size={28} /></div>}
              <Image src={data.photoUrl} alt={data.fullName} width={76} height={76} priority={priority} className={imageState === "ready" ? "medical-card-photo-image is-ready" : "medical-card-photo-image"} onLoad={() => setImageState("ready")} onError={() => setImageState("error")} />
            </>
          ) : <User size={34} aria-hidden="true" />}
        </div>
        <div className="medical-card-person">
          <span className="medical-card-kicker">CARD HOLDER</span>
          <h3 title={data.fullName}>{data.fullName}</h3>
          {data.dob && <span className="medical-card-dob"><Calendar size={11} aria-hidden="true" /> DOB {data.dob}</span>}
          <span className="medical-card-contact-name" title={data.emergencyName}>Contact: <strong>{data.emergencyName || "Not recorded"}</strong></span>
        </div>
        <div className="medical-card-qr">
          <div className="medical-card-qr-code"><QRCodeSVG value={publicUrl || "PulseID"} size={66} level="H" /></div>
          <span>SCAN PROFILE</span>
        </div>
      </div>

      <div className="medical-card-alerts">
        <div className="medical-card-alert medical-card-alert-critical">
          <span className="medical-card-section-label">ALLERGIES</span>
          <strong title={allergies.join(", ")}>{allergies.length ? allergies.slice(0, 2).map(a => a.replace(/^💊\s*/, "")).join(" · ") : "None recorded"}{allergies.length > 2 ? ` +${allergies.length - 2}` : ""}</strong>
        </div>
        <div className="medical-card-alert">
          <span className="medical-card-section-label">CONDITIONS</span>
          <strong title={conditions.join(", ")}>{conditions.length ? conditions.slice(0, 2).join(" · ") : "None recorded"}{conditions.length > 2 ? ` +${conditions.length - 2}` : ""}</strong>
        </div>
      </div>

      <div className="medical-card-actions">
        <div className="medical-card-blood"><Droplets size={18} aria-hidden="true" /><div><span>BLOOD TYPE</span><strong>{data.bloodGroup || "—"}</strong></div></div>
        <div className="medical-card-phone"><Phone size={19} aria-hidden="true" /><div><span>EMERGENCY PHONE</span><strong title={data.emergencyPhone}>{data.emergencyPhone || "Not recorded"}</strong></div></div>
      </div>
      <div className="medical-card-footer"><span>MEDICAL INFORMATION • KEEP ACCESSIBLE</span><span>REF {data.publicId?.slice(0, 8).toUpperCase() || "SAMPLE"}</span></div>
    </div>
  );
}

function BackContent({ data, instructionPage = 0 }: { data: EmergencyData; instructionPage?: number }) {
  const medications = data.currentMedications?.filter(Boolean) ?? [];
  const instructionPages = paginateCardInstructions(data.medications);
  const continued = instructionPage > 0;
  return (
    <div className="medical-card-content medical-card-back-content">
      <CardHeader back />
      <div className="medical-card-back-heading"><ShieldPlus size={17} aria-hidden="true" /><div><span>{continued ? "SPECIAL INSTRUCTIONS CONTINUED" : "MEDICAL RECORD"}</span><strong title={data.fullName}>{data.fullName}</strong></div></div>
      {!continued && <div className="medical-card-back-section"><span className="medical-card-section-label">CURRENT MEDICATIONS</span><div className="medical-card-medications">{medications.length ? <>{medications.slice(0, 3).map(m => <span key={m} title={m}>{m}</span>)}{medications.length > 3 && <span>+{medications.length - 3} more · scan QR</span>}</> : <em>None recorded</em>}</div></div>}
      <div className="medical-card-back-section medical-card-notes"><span className="medical-card-section-label">SPECIAL INSTRUCTIONS {instructionPages.length > 1 ? `${instructionPage + 1} / ${instructionPages.length}` : ""}</span><p>{instructionPages[instructionPage] || ""}</p></div>
      {!continued && <div className="medical-card-measures"><div><Ruler size={14} aria-hidden="true" /><span>HEIGHT</span><strong>{formatHeight(data.height)}</strong></div><div><Scale size={14} aria-hidden="true" /><span>WEIGHT</span><strong>{formatWeight(data.weight)}</strong></div></div>}
      <div className="medical-card-footer"><span>{instructionPages.length > 1 ? "KEEP ALL INSTRUCTION CARDS TOGETHER" : "SCAN THE QR CODE ON THE FRONT FOR CURRENT DETAILS"}</span><span>REF {data.publicId?.slice(0, 8).toUpperCase() || "SAMPLE"}</span></div>
    </div>
  );
}

export default function EmergencyCard({ data, theme = "daylight", forcedSide, instructionPage = 0, priority = false, disableResponsive = false, innerRef }: { data: EmergencyData; theme?: CardTheme; forcedSide?: "front" | "back"; instructionPage?: number; priority?: boolean; disableResponsive?: boolean; innerRef?: React.Ref<HTMLDivElement> }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [measuredScale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentFlipped = forcedSide ? forcedSide === "back" : isFlipped;
  const scale = disableResponsive ? 1 : measuredScale;
  const publicUrl = isMounted ? `${window.location.origin}/v/${encodeURIComponent(data.publicId || "sample-id")}` : "";

  useEffect(() => {
    const mount = requestAnimationFrame(() => setIsMounted(true));
    if (disableResponsive) return () => cancelAnimationFrame(mount);
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / 480)));
    if (containerRef.current) observer.observe(containerRef.current);
    return () => { cancelAnimationFrame(mount); observer.disconnect(); };
  }, [disableResponsive]);

  const wrapperStyle: React.CSSProperties = { transform: `scale(${scale})`, marginBottom: -304 * (1 - scale) };
  const face = (side: "front" | "back") => <div className="medical-card-face" data-card-theme={theme}>{side === "front" ? <FrontContent key={data.photoUrl} data={data} publicUrl={publicUrl} priority={priority} /> : <BackContent data={data} instructionPage={instructionPage} />}</div>;

  if (forcedSide) return <div ref={containerRef} className="medical-card-container"><div ref={innerRef} className="medical-card-wrapper" style={wrapperStyle}>{face(forcedSide)}</div></div>;

  return (
    <div ref={containerRef} className="medical-card-container">
      <div className="medical-card-wrapper ui-flip-hint perspective-1000" style={wrapperStyle} role="button" tabIndex={0} aria-label={currentFlipped ? "Show front of emergency card" : "Show back of emergency card"} onClick={() => setIsFlipped(value => !value)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setIsFlipped(value => !value); } }}>
        <div className="card-turn relative h-full w-full" data-flipped={currentFlipped}>
          <div aria-hidden={currentFlipped} className="card-face absolute inset-0">{face("front")}</div>
          <div aria-hidden={!currentFlipped} className="card-face card-back absolute inset-0">{face("back")}</div>
        </div>
      </div>
      <p aria-hidden="true" className="mt-2 text-sm text-muted-foreground">Tap or press Enter to flip</p>
    </div>
  );
}

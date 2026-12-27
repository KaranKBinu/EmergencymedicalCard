import Image from "next/image";
import Link from "next/link";
import PublicDocumentPreview from "@/components/PublicDocumentPreview";
import {
  Phone, AlertCircle, Info, Activity, User, MapPin, Calendar,
  Pill,
  Shield, Clock, ArrowRight
} from "lucide-react";

interface PublicMedicalRecord {
  fullName: string;
  photoUrl?: string;
  bloodGroup: string;
  emergencyName: string;
  emergencyPhone: string;
  medicalConditions: string[];
  allergies: string[];
  currentMedications?: string[];
  medications?: string;
  address?: string;
  dob?: string;
  gender?: string;
  history: import("@/lib/profile").DashboardData["history"];
}

const glass = { background: "var(--color-card)" };
const glassDark = { background: "var(--color-background)" };

export default function PublicEmergencyProfile({ data, isLoggedIn = true }: { data: PublicMedicalRecord, isLoggedIn?: boolean }) {

  return (

    <div
      className="min-h-screen bg-background text-foreground font-sans"
    >
      {/* ─────────────────────────────────────────────
          DESKTOP LAYOUT: two-column grid
          MOBILE: single stacked column
      ───────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 items-start">

          {/* ══════════════════════════════════════
              LEFT SIDEBAR — sticky on desktop
          ══════════════════════════════════════ */}
          <aside
            className="w-full lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-8 space-y-4"
          >
            {/* Profile card */}
            <div
              className="rounded-[2rem] border border-white/8 p-4 sm:p-6 flex flex-col items-center text-center space-y-3"
              style={glass}
            >
              {/* Avatar */}
              <div
                className="w-16 h-16 sm:w-24 sm:h-24 lg:w-36 lg:h-36 rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl shadow-black/40 flex items-center justify-center"
                style={glassDark}
              >
                {data.photoUrl ? (
                  <Image width={144} height={144} unoptimized src={data.photoUrl} alt={data.fullName} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <User className="w-12 h-12 lg:w-16 lg:h-16 text-white/15" />
                )}
              </div>

              {/* Name */}
              <div className="space-y-1.5">
                <h1 className="font-heading text-xl lg:text-2xl font-extrabold tracking-tight text-white leading-tight">
                  {data.fullName}
                </h1>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className="text-red-400 font-black text-base">{data.bloodGroup}</span>
                  {data.gender && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-white/20 inline-block" />
                      <span className="text-xs font-extrabold uppercase text-white/40 tracking-wider">{data.gender}</span>
                    </>
                  )}
                </div>
                {data.dob && (
                  <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span className="text-xs font-bold">{data.dob}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Emergency call CTA */}
            <a
              href={`tel:${data.emergencyPhone}`}
              className="flex items-center justify-between p-5 rounded-[1.75rem] border border-red-500/30 hover:border-red-400/50 active:scale-95 transition-colors cursor-pointer group shadow-xl shadow-red-500/10 w-full"
              style={{ background: "rgba(239,68,68,0.10)" }}
            >
              <div className="text-left min-w-0 pr-3">
                <span className="text-xs uppercase font-semibold text-red-100 tracking-wide block mb-1">Emergency Contact</span>
                <p className="text-base font-bold text-white leading-tight group-hover:text-red-300 transition-colors break-words">{data.emergencyName}</p>
                <p className="text-xs text-red-200 font-bold mt-0.5 tracking-wider">{data.emergencyPhone}</p>
              </div>
              <div className="w-11 h-11 shrink-0 rounded-2xl bg-red-500/15 border border-red-400/20 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-red-500/20">
                <Phone className="w-5 h-5 text-red-300 fill-red-300/20" />
              </div>
            </a>



            {/* Address — sidebar desktop only */}
            <div
              className="rounded-[2rem] border border-white/7 p-5 hidden lg:block"
              style={glass}
            >
              <div className="space-y-2">
                <SectionLabel icon={<MapPin className="w-3 h-3 text-indigo-400/70" />} title="Address" />
                <div className="p-3 rounded-xl text-sm text-white/55 leading-relaxed border border-white/5 font-medium" style={glassDark}>
                  {data.address || "No address provided."}
                </div>
              </div>
            </div>

            {/* PulseID badge */}
            <div className="flex items-center gap-2 justify-center pt-1">
              <Shield className="w-3 h-3 text-white/15" />
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">PulseID · Emergency Profile</p>
            </div>
          </aside>

          {/* ══════════════════════════════════════
              RIGHT MAIN CONTENT
          ══════════════════════════════════════ */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* ── Critical Allergies ── */}
            <div className="space-y-3">
              <SectionTitle icon={<AlertCircle className="w-4 h-4 text-red-400" />} title="Critical Allergies" />
              {data.allergies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {data.allergies.map((a) => {
                    const isMed = a.startsWith('💊 ');
                    const displayName = isMed ? a.replace('💊 ', '') : a;
                    return (
                      <div key={a} className="relative">
                        {isMed && (
                          <div className="absolute -top-1 -left-1 z-10">
                            <div className="w-4 h-2 bg-indigo-400 rounded-full border border-indigo-300/20 flex items-center overflow-hidden rotate-[-35deg]">
                              <div className="w-1/2 h-full bg-indigo-400" />
                              <div className="w-1/2 h-full bg-white/80" />
                            </div>
                          </div>
                        )}
                        <div
                          className={`px-4 py-3 rounded-2xl border font-black text-sm text-center  transition-transform ${
                            isMed ? 'border-indigo-400/20 text-indigo-200' : 'border-red-500/20 text-red-300'
                          }`}
                          style={{
                            background: isMed ? 'rgba(168,184,255,0.10)' : 'rgba(239,68,68,0.08)',
                          }}
                        >
                          {displayName}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyState text="No known allergies recorded." />
              )}
            </div>

            {/* ── Medical Conditions ── */}
            <div className="space-y-3">
              <SectionTitle icon={<Activity className="w-4 h-4 text-indigo-400" />} title="Medical Conditions" />
              {data.medicalConditions.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {data.medicalConditions.map((c) => (
                    <AlertCard key={c} label={c} variant="accent" />
                  ))}
                </div>
              ) : (
                <EmptyState text="No chronic conditions on record." />
              )}
            </div>

            {/* ── Current Medications ── */}
            {data.currentMedications && data.currentMedications.length > 0 && (
              <div className="space-y-3">
                <SectionTitle icon={<Pill className="w-4 h-4 text-accent" />} title="Current Medications" />
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {data.currentMedications.map((m) => (
                    <div
                      key={m}
                      className="px-4 py-3 rounded-2xl border border-indigo-400/18 text-indigo-200 font-black text-sm text-center  transition-transform"
                      style={{ background: 'rgba(168,184,255,0.10)' }}
                    >
                      {m}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Address — mobile only ── */}
            <div
              className="rounded-[2rem] border border-white/7 p-5 lg:hidden"
              style={glass}
            >
              <div className="space-y-2">
                <SectionLabel icon={<MapPin className="w-3 h-3 text-indigo-400/70" />} title="Address" />
                <div className="p-3 rounded-xl text-sm text-white/55 leading-relaxed border border-white/5 font-medium" style={glassDark}>
                  {data.address || "No address provided."}
                </div>
              </div>
            </div>

            {/* ── Medical Notes — always visible, above history ── */}
            {data.medications && (
              <div className="space-y-3">
                <SectionTitle icon={<Info className="w-4 h-4 text-white/40" />} title="Medical Notes" />
                <div
                  className="rounded-[2rem] border border-white/7 p-5"
                  style={glass}
                >
                  <p className="text-sm text-white/60 leading-relaxed italic font-medium">
                    {data.medications}
                  </p>
                </div>
              </div>
            )}

            {/* ── Medical History ── */}
            {data.history && data.history.length > 0 && (
              <div className="space-y-3">
                <SectionTitle icon={<Clock className="w-4 h-4 text-accent" />} title="Medical History" />
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {data.history.map((item, idx: number) => (
                    <div
                      key={idx}
                      className="rounded-[2rem] border border-white/7 p-5 lg:p-6 relative overflow-hidden group hover:border-accent/40 transition-colors"
                      style={glass}
                    >

                      <div className="flex justify-between items-start gap-3 mb-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 shrink-0 rounded-xl border border-indigo-400/18 flex items-center justify-center"
                            style={{ background: 'rgba(168,184,255,0.12)' }}
                          >
                            <Activity className="w-4 h-4 text-accent" />
                          </div>
                          <h4 className="font-heading font-extrabold text-white text-sm lg:text-base tracking-tight leading-tight">{item.title}</h4>
                        </div>
                        <span
                          className="text-[9px] font-black text-muted-foreground uppercase tracking-widest px-2.5 py-1 rounded-lg border border-white/7 shrink-0 whitespace-nowrap"
                          style={glassDark}
                        >
                          {item.date}
                        </span>
                      </div>

                      {item.description && (
                        <p className="text-sm text-white/45 leading-relaxed italic mb-3 pl-10 border-l border-white/8 ml-4">
                          {item.description}
                        </p>
                      )}

                      {item.files.length > 0 && (
                        <div className="mt-4 space-y-2" aria-label={`Documents for ${item.title}`}>
                          <p className="text-xs font-bold text-muted-foreground">Documents</p>
                          {item.files.map((file, fileIndex) => (
                            <PublicDocumentPreview key={`${file.url}-${fileIndex}`} name={file.name} url={file.url} />
                          ))}
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
          {/* end right content */}
        </div>
      </div>

      {/* ── Fixed Floating CTA Button for Anonymous Viewers ── */}
      {!isLoggedIn && (
        <div
          className="mx-auto mb-8 w-[calc(100%-2rem)] max-w-sm"
        >
          <Link
            href="/register"
            className="flex items-center justify-between p-4 rounded-2xl border border-indigo-400/30 hover:border-indigo-400/50  active:scale-95 transition-colors cursor-pointer group shadow-2xl shadow-black/40 w-full text-left"
            style={{ background: "var(--color-card)" }}
          >
            <div className="min-w-0 pr-3">
              <span className="text-[8px] uppercase font-black text-accent tracking-widest block mb-0.5">Get Protected</span>
              <p className="text-xs font-black text-white leading-tight group-hover:text-indigo-200 transition-colors">Create Your Own Pass</p>
              <p className="text-[9px] text-white/45 font-medium mt-0.5">Free digital medical identity card</p>
            </div>
            <div className="w-8 h-8 shrink-0 rounded-lg bg-indigo-400/25 border border-indigo-400/35 flex items-center justify-center group-hover:translate-x-0.5 transition-colors shadow-md shadow-indigo-400/10">
              <ArrowRight className="w-3.5 h-3.5 text-indigo-200" />
            </div>
          </Link>
        </div>
      )}


    </div>

  );
}

/* ─── Sub-components ─── */

function SectionTitle({ icon, title }: { icon: React.ReactNode, title: string }) {
  return (
    <div className="flex items-center gap-2 px-1 mb-1">
      {icon}
      <h2 className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">{title}</h2>
    </div>
  );
}

function SectionLabel({ icon, title }: { icon: React.ReactNode, title: string }) {
  return (
    <div className="flex items-center gap-1.5 text-white/28 text-[10px] uppercase font-extrabold tracking-widest">
      {icon}
      {title}
    </div>
  );
}


function AlertCard({ label, variant }: { label: string, variant: 'destructive' | 'accent' }) {
  const isDestructive = variant === 'destructive';
  return (
    <div
      className={`px-4 py-3 rounded-2xl border font-black text-sm text-center  transition-transform ${
        isDestructive ? 'border-red-500/18 text-red-300' : 'border-indigo-500/18 text-indigo-300'
      }`}
      style={{
        background: isDestructive ? 'rgba(239,68,68,0.07)' : 'rgba(168,184,255,0.10)',
      }}
    >
      {label}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="text-muted-foreground text-sm italic font-medium px-1 py-3">{text}</p>
  );
}

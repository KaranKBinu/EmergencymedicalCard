"use client";

import Image from "next/image";
import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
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
  history: Omit<import("@/lib/profile").DashboardData["history"][number], "files">[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 28 } }
};

const glass = {
  background: "rgba(255,255,255,0.045)",
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
} as React.CSSProperties;

const glassDark = {
  background: "rgba(255,255,255,0.025)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
} as React.CSSProperties;

export default function PublicEmergencyProfile({ data, isLoggedIn = true }: { data: PublicMedicalRecord, isLoggedIn?: boolean }) {

  return (
    <MotionConfig reducedMotion="user">
    <motion.div
      initial={false}
      animate="show"
      variants={containerVariants}
      className="min-h-screen text-white font-sans"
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
          <motion.aside
            variants={itemVariants}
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
                <h1 className="text-xl lg:text-2xl font-black tracking-tight text-white leading-tight">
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
            <motion.a
              variants={itemVariants}
              href={`tel:${data.emergencyPhone}`}
              className="flex items-center justify-between p-5 rounded-[1.75rem] border border-red-500/30 hover:border-red-400/50 active:scale-95 transition-all cursor-pointer group shadow-xl shadow-red-500/10 w-full"
              style={{ background: "rgba(239,68,68,0.10)", backdropFilter: "blur(20px)" }}
            >
              <div className="text-left min-w-0 pr-3">
                <span className="text-xs uppercase font-semibold text-red-100 tracking-wide block mb-1">Emergency Contact</span>
                <p className="text-base font-bold text-white leading-tight group-hover:text-red-300 transition-colors break-words">{data.emergencyName}</p>
                <p className="text-xs text-red-300/65 font-bold mt-0.5 tracking-wider">{data.emergencyPhone}</p>
              </div>
              <div className="w-11 h-11 shrink-0 rounded-2xl bg-red-500/15 border border-red-400/20 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-red-500/20">
                <Phone className="w-5 h-5 text-red-300 fill-red-300/20" />
              </div>
            </motion.a>



            {/* Address — sidebar desktop only */}
            <motion.div
              variants={itemVariants}
              className="rounded-[2rem] border border-white/7 p-5 hidden lg:block"
              style={glass}
            >
              <div className="space-y-2">
                <SectionLabel icon={<MapPin className="w-3 h-3 text-teal-400/70" />} title="Address" />
                <div className="p-3 rounded-xl text-sm text-white/55 leading-relaxed border border-white/5 font-medium" style={glassDark}>
                  {data.address || "No address provided."}
                </div>
              </div>
            </motion.div>

            {/* PulseID badge */}
            <div className="flex items-center gap-2 justify-center pt-1">
              <Shield className="w-3 h-3 text-white/15" />
              <p className="text-[9px] text-white/18 font-bold uppercase tracking-widest">PulseID · Verified Emergency Profile</p>
            </div>
          </motion.aside>

          {/* ══════════════════════════════════════
              RIGHT MAIN CONTENT
          ══════════════════════════════════════ */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* ── Critical Allergies ── */}
            <motion.div variants={itemVariants} className="space-y-3">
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
                            <div className="w-4 h-2 bg-sky-400 rounded-full border border-sky-300/20 flex items-center overflow-hidden rotate-[-35deg]">
                              <div className="w-1/2 h-full bg-sky-400" />
                              <div className="w-1/2 h-full bg-white/80" />
                            </div>
                          </div>
                        )}
                        <div
                          className={`px-4 py-3 rounded-2xl border font-black text-sm text-center hover:scale-[1.02] transition-transform ${
                            isMed ? 'border-teal-400/20 text-teal-200' : 'border-red-500/20 text-red-300'
                          }`}
                          style={{
                            background: isMed ? 'rgba(14,165,233,0.08)' : 'rgba(239,68,68,0.08)',
                            backdropFilter: 'blur(14px)',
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
            </motion.div>

            {/* ── Medical Conditions ── */}
            <motion.div variants={itemVariants} className="space-y-3">
              <SectionTitle icon={<Activity className="w-4 h-4 text-teal-400" />} title="Medical Conditions" />
              {data.medicalConditions.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {data.medicalConditions.map((c) => (
                    <AlertCard key={c} label={c} variant="accent" />
                  ))}
                </div>
              ) : (
                <EmptyState text="No chronic conditions on record." />
              )}
            </motion.div>

            {/* ── Current Medications ── */}
            {data.currentMedications && data.currentMedications.length > 0 && (
              <motion.div variants={itemVariants} className="space-y-3">
                <SectionTitle icon={<Pill className="w-4 h-4 text-accent" />} title="Current Medications" />
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {data.currentMedications.map((m) => (
                    <div
                      key={m}
                      className="px-4 py-3 rounded-2xl border border-teal-400/18 text-teal-200 font-black text-sm text-center hover:scale-[1.02] transition-transform"
                      style={{ background: 'rgba(14,165,233,0.07)', backdropFilter: 'blur(14px)' }}
                    >
                      {m}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Address — mobile only ── */}
            <motion.div
              variants={itemVariants}
              className="rounded-[2rem] border border-white/7 p-5 lg:hidden"
              style={glass}
            >
              <div className="space-y-2">
                <SectionLabel icon={<MapPin className="w-3 h-3 text-teal-400/70" />} title="Address" />
                <div className="p-3 rounded-xl text-sm text-white/55 leading-relaxed border border-white/5 font-medium" style={glassDark}>
                  {data.address || "No address provided."}
                </div>
              </div>
            </motion.div>

            {/* ── Medical Notes — always visible, above history ── */}
            {data.medications && (
              <motion.div variants={itemVariants} className="space-y-3">
                <SectionTitle icon={<Info className="w-4 h-4 text-white/40" />} title="Medical Notes" />
                <div
                  className="rounded-[2rem] border border-white/7 p-5"
                  style={glass}
                >
                  <p className="text-sm text-white/60 leading-relaxed italic font-medium">
                    {data.medications}
                  </p>
                </div>
              </motion.div>
            )}

            {/* ── Medical History ── */}
            {data.history && data.history.length > 0 && (
              <div className="space-y-3">
                <SectionTitle icon={<Clock className="w-4 h-4 text-accent" />} title="Medical History" />
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {data.history.map((item, idx: number) => (
                    <motion.div
                      variants={itemVariants}
                      key={idx}
                      className="rounded-[2rem] border border-white/7 p-5 lg:p-6 relative overflow-hidden group hover:border-teal-400/18 transition-colors"
                      style={glass}
                    >
                      <div className="absolute top-0 right-0 w-20 h-20 bg-teal-400/4 blur-2xl -mr-10 -mt-10 group-hover:bg-teal-400/6 transition-colors" />

                      <div className="flex justify-between items-start gap-3 mb-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 shrink-0 rounded-xl border border-teal-400/18 flex items-center justify-center"
                            style={{ background: 'rgba(14,165,233,0.09)' }}
                          >
                            <Activity className="w-4 h-4 text-accent" />
                          </div>
                          <h4 className="font-extrabold text-white text-sm lg:text-base tracking-tight leading-tight">{item.title}</h4>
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

                    </motion.div>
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
        <motion.div
          initial={{ opacity: 0, x: 100, y: 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ type: "spring", delay: 0.8, stiffness: 220, damping: 22 }}
          className="mx-auto mb-8 w-[calc(100%-2rem)] max-w-sm"
        >
          <Link
            href="/register"
            className="flex items-center justify-between p-4 rounded-2xl border border-teal-400/30 hover:border-sky-400/50 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group shadow-2xl shadow-black/40 w-full text-left"
            style={{ background: "rgba(10,22,40,0.85)", backdropFilter: "blur(20px)" }}
          >
            <div className="min-w-0 pr-3">
              <span className="text-[8px] uppercase font-black text-accent tracking-widest block mb-0.5">Get Protected</span>
              <p className="text-xs font-black text-white leading-tight group-hover:text-teal-200 transition-colors">Create Your Own Pass</p>
              <p className="text-[9px] text-white/45 font-medium mt-0.5">Free digital medical identity card</p>
            </div>
            <div className="w-8 h-8 shrink-0 rounded-lg bg-teal-400/25 border border-sky-400/35 flex items-center justify-center group-hover:translate-x-0.5 transition-all shadow-md shadow-teal-400/10">
              <ArrowRight className="w-3.5 h-3.5 text-teal-200" />
            </div>
          </Link>
        </motion.div>
      )}


    </motion.div>
    </MotionConfig>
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
      className={`px-4 py-3 rounded-2xl border font-black text-sm text-center hover:scale-[1.02] transition-transform ${
        isDestructive ? 'border-red-500/18 text-red-300' : 'border-teal-500/18 text-teal-300'
      }`}
      style={{
        background: isDestructive ? 'rgba(239,68,68,0.07)' : 'rgba(13,148,136,0.07)',
        backdropFilter: 'blur(14px)',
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

import Image from "next/image";
import Link from "next/link";
import PublicDocumentPreview from "@/components/PublicDocumentPreview";
import { Activity, AlertTriangle, ArrowRight, Calendar, ClipboardList, Droplets, FileHeart, MapPin, Phone, Pill, ShieldPlus, User } from "lucide-react";
import "./public-profile.css";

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

export default function PublicEmergencyProfile({ data, isLoggedIn = true }: { data: PublicMedicalRecord; isLoggedIn?: boolean }) {
  return (
    <div className="public-profile">
      <header className="public-topbar">
        <div className="public-topbar-inner">
          <Link href="/" className="public-brand" aria-label="PulseID home"><Activity size={20} strokeWidth={2.5} aria-hidden="true" />Pulse<span>ID</span></Link>
          <div className="public-topbar-label"><ShieldPlus size={16} aria-hidden="true" /> Emergency medical profile</div>
        </div>
      </header>

      <main className="public-main">
        <div className="public-intro"><span className="public-eyebrow">EMERGENCY PROFILE</span><p>Current details for urgent care and first responders.</p></div>
        <section className="public-hero" aria-labelledby="public-name">
          <div className="public-person">
            <div className="public-avatar">{data.photoUrl ? <Image width={96} height={96} unoptimized src={data.photoUrl} alt={data.fullName} className="h-full w-full object-cover" priority /> : <User size={38} aria-hidden="true" />}</div>
            <div className="public-person-text"><span className="public-field-label">PATIENT</span><h1 id="public-name">{data.fullName}</h1><div className="public-person-meta">{data.dob && <span><Calendar size={14} aria-hidden="true" /> Born {data.dob}</span>}{data.gender && <span>{data.gender}</span>}</div></div>
          </div>
          <div className="public-blood"><Droplets size={21} aria-hidden="true" /><span>BLOOD TYPE</span><strong>{data.bloodGroup || "—"}</strong></div>
        </section>

        <section className="public-contact" aria-labelledby="contact-heading">
          <div className="public-contact-copy"><span className="public-field-label" id="contact-heading">EMERGENCY CONTACT</span><strong>{data.emergencyName || "Not recorded"}</strong><span>{data.emergencyPhone || "No phone number provided"}</span></div>
          {data.emergencyPhone && <a href={`tel:${data.emergencyPhone}`} className="public-call"><Phone size={19} aria-hidden="true" /> Call contact</a>}
        </section>

        <section className="public-panel public-panel-critical" aria-labelledby="allergy-heading">
            <h2 id="allergy-heading"><AlertTriangle size={20} aria-hidden="true" /> Allergies</h2>
            {data.allergies.length ? <ul className="public-tag-list">{data.allergies.map(a => <li key={a}>{a.replace(/^💊\s*/, "")}</li>)}</ul> : <p className="public-empty">No known allergies recorded.</p>}
        </section>

        <div className="public-section-heading"><span>MEDICAL RECORD</span><p>Details supplied by the card holder</p></div>
        <div className="public-record-grid">
          <section className="public-panel" aria-labelledby="conditions-heading">
            <h2 id="conditions-heading"><FileHeart size={20} aria-hidden="true" /> Medical conditions</h2>
            {data.medicalConditions.length ? <ul className="public-tag-list">{data.medicalConditions.map(c => <li key={c}>{c}</li>)}</ul> : <p className="public-empty">No conditions recorded.</p>}
          </section>
          <section className="public-panel" aria-labelledby="medications-heading">
            <h2 id="medications-heading"><Pill size={20} aria-hidden="true" /> Current medications</h2>
            {data.currentMedications?.length ? <ul className="public-tag-list">{data.currentMedications.map(m => <li key={m}>{m}</li>)}</ul> : <p className="public-empty">No medications recorded.</p>}
          </section>
        </div>
        <section className="public-panel public-instructions" aria-labelledby="instructions-heading">
          <h2 id="instructions-heading"><ClipboardList size={20} aria-hidden="true" /> Special instructions</h2>
          <p>{data.medications || "No special instructions noted."}</p>
        </section>

        {data.address && <section className="public-address" aria-label="Address"><MapPin size={18} aria-hidden="true" /><div><span className="public-field-label">ADDRESS</span><p>{data.address}</p></div></section>}

        {data.history?.length > 0 && <section className="public-history" aria-labelledby="history-heading"><div className="public-history-heading"><h2 id="history-heading"><Activity size={20} aria-hidden="true" /> Medical history</h2><span>{data.history.length} {data.history.length === 1 ? "record" : "records"}</span></div><div className="public-history-grid">{data.history.map((item, index) => <article key={`${item.title}-${index}`} className="public-history-item"><div className="public-history-item-heading"><h3>{item.title}</h3><time>{item.date}</time></div>{item.description && <p>{item.description}</p>}{item.files.length > 0 && <div className="public-documents"><span className="public-field-label">DOCUMENTS</span>{item.files.map((file, fileIndex) => <PublicDocumentPreview key={`${file.url}-${fileIndex}`} name={file.name} url={file.url} tone="light" />)}</div>}</article>)}</div></section>}

        <p className="public-disclaimer">This information is provided by the card holder. Scan the card QR code or use this page for the latest available record.</p>
        {!isLoggedIn && <Link href="/register" className="public-create-link">Create your own emergency card <ArrowRight size={17} aria-hidden="true" /></Link>}
      </main>
    </div>
  );
}

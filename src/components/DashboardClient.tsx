"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import EmergencyCard, { type CardTheme } from "@/components/EmergencyCard";
import { Download, Share2, Edit3, Shield, LogOut, Droplets, Calendar, Phone, Activity, ChevronDown, FileText, Image as ImageIcon, ExternalLink, Loader2, Moon, Sun, Waves } from "lucide-react";
import toast from "react-hot-toast";
import { signOut } from "next-auth/react";
import dynamic from "next/dynamic";
import { flushSync } from "react-dom";
import { paginateCardInstructions } from "@/lib/card-instructions";

const EditRecordModal = dynamic(
  () => import("@/components/EditRecordModal"),
  { ssr: false, loading: () => <div role="status" className="fixed inset-x-0 bottom-6 z-50 mx-auto flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 shadow-lg"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Opening medical record…</div> }
);

const cardThemes: { id: CardTheme; label: string; icon: typeof Moon }[] = [
  { id: "midnight", label: "Midnight", icon: Moon },
  { id: "daylight", label: "Daylight", icon: Sun },
  { id: "ocean", label: "Ocean", icon: Waves },
];

const cardThemeStorageKey = "pulseid-card-theme";
const getCardTheme = (): CardTheme => {
  const saved = window.localStorage.getItem(cardThemeStorageKey);
  return saved === "midnight" || saved === "ocean" ? saved : "daylight";
};
const getServerCardTheme = (): CardTheme => "daylight";
const subscribeCardTheme = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener("pulseid-card-theme-change", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("pulseid-card-theme-change", notify);
  };
};

export default function DashboardClient({ initialData }: { initialData: import("@/lib/profile").DashboardData }) {
  const editTrigger = useRef<HTMLButtonElement>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const exporting = useRef(false);
  const [isExporting, setIsExporting] = useState(false);
  const cardTheme = useSyncExternalStore(subscribeCardTheme, getCardTheme, getServerCardTheme);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRefs = useRef<(HTMLDivElement | null)[]>([]);
  const instructionPages = paginateCardInstructions(initialData.medications);
  const missingFields = [
    ["Name", initialData.fullName],
    ["Blood group", initialData.bloodGroup],
    ["Emergency contact name", initialData.emergencyName],
    ["Emergency contact phone", initialData.emergencyPhone],
    ["Date of birth", initialData.dob],
    ["Gender", initialData.gender],
  ].filter(([, value]) => !value).map(([label]) => label);
  const isProfileIncomplete = missingFields.length > 0;

  const chooseCardTheme = (theme: CardTheme) => {
    window.localStorage.setItem(cardThemeStorageKey, theme);
    window.dispatchEvent(new Event("pulseid-card-theme-change"));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDownloadOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  const withExportCards = async (capture: (front: HTMLDivElement, backs: HTMLDivElement[]) => Promise<void>) => {
    if (exporting.current) return;
    exporting.current = true;
    try {
      flushSync(() => setIsExporting(true));
      // Let export faces and photos render before capture.
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const backs = backRefs.current.slice(0, instructionPages.length);
      if (!frontRef.current || backs.length !== instructionPages.length || backs.some(back => !back)) throw new Error("Card preview unavailable");
      let imageTimeout: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          Promise.all(Array.from(frontRef.current.querySelectorAll("img")).map(image => image.decode().catch(() => undefined))),
          new Promise<never>((_, reject) => { imageTimeout = setTimeout(() => reject(new Error("Card photo timed out")), 8000); }),
        ]);
      } finally {
        clearTimeout(imageTimeout);
      }
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      await capture(frontRef.current, backs as HTMLDivElement[]);
    } finally {
      exporting.current = false;
      setIsExporting(false);
    }
  };

  const handleDownloadPNG = async () => {
    if (exporting.current) return;
    const toastId = toast.loading("Generating high-resolution PNGs...");
    try {
      await withExportCards(async (front, backs) => {
      
        const { toPng } = await import("html-to-image");
        const frontDataUrl = await toPng(front, { pixelRatio: 3 });
        const backDataUrls = await Promise.all(backs.map(back => toPng(back, { pixelRatio: 3 })));
      
        const download = (url: string, side: string) => {
          const link = document.createElement('a');
          link.download = `Emergency-Card-${side}-${initialData.fullName.replace(/\s+/g, '-')}.png`;
          link.href = url;
          link.click();
        };
      
        download(frontDataUrl, 'Front');
        for (const [index, url] of backDataUrls.entries()) {
          await new Promise(resolve => setTimeout(resolve, 300));
          download(url, `Back-${index + 1}`);
        }
      
        toast.success("PNGs downloaded!", { id: toastId });
        setIsDownloadOpen(false);
      });
    } catch {
      toast.error("Failed to generate PNGs.", { id: toastId });
    }
  };

  const handleDownloadPDF = async () => {
    if (exporting.current) return;
    const toastId = toast.loading("Preparing your PDF document...");
    try {
      await withExportCards(async (front, backs) => {
      
        const { toPng } = await import("html-to-image");
        const { jsPDF } = await import("jspdf");
      
        // Capture every wallet-size side, including instruction continuations.
        const frontImg = await toPng(front, { pixelRatio: 2 });
        const backImgs = await Promise.all(backs.map(back => toPng(back, { pixelRatio: 2 })));
      
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });
      
        const pageWidth = pdf.internal.pageSize.getWidth();
        const cardWidth = 85.6; // Standard credit card width (85.6mm)
        const cardHeight = 54.1; // Standard credit card height (54.1mm)
        const margin = (pageWidth - (cardWidth * 2)) / 2; // Centers the side-by-side cards (19.4mm)
      
        // Print cards at actual credit-card size on A4.
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(15);
        pdf.setTextColor(30, 30, 30);
        const title = "Emergency Medical Card";
        const titleWidth = pdf.getTextWidth(title);
        pdf.text(title, (pageWidth - titleWidth) / 2, 19);
      
        // Add Subtitle
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(100, 100, 100);
        const subtitle = `Print at 100% scale • ${initialData.fullName}`;
        const subtitleWidth = pdf.getTextWidth(subtitle);
        pdf.text(subtitle, (pageWidth - subtitleWidth) / 2, 26);
      
        pdf.addImage(frontImg, 'PNG', margin, 37, cardWidth, cardHeight);
        pdf.addImage(backImgs[0], 'PNG', margin + cardWidth, 37, cardWidth, cardHeight);
      
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.2);
        pdf.line(margin + cardWidth, 37, margin + cardWidth, 37 + cardHeight);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(50, 50, 50);
        pdf.text("PRINTING & FOLDING", margin, 107);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7);
        pdf.setTextColor(100, 100, 100);
        pdf.text("Cut around the paired cards, fold at the center line, and keep any numbered instruction cards together.", margin, 114);
        pdf.text("The QR code opens the current public emergency profile and documents.", margin, 119);

        backImgs.slice(1).forEach((image, index) => {
          if (index > 0 && index % 4 === 0) pdf.addPage();
          const slot = index % 4;
          const firstPage = index < 4;
          const x = margin + (slot % 2) * cardWidth;
          const y = (firstPage ? 133 : 25) + Math.floor(slot / 2) * 63;
          pdf.addImage(image, 'PNG', x, y, cardWidth, cardHeight);
        });

        pdf.setFontSize(7);
        pdf.text(`Printed: ${new Date().toLocaleDateString()}  |  ID: ${initialData.publicId.slice(0, 8)}`, margin, 286);
      
        pdf.save(`Medical-ID-${initialData.fullName.replace(/\s+/g, '-')}.pdf`);
        toast.success("PDF document ready!", { id: toastId });
        setIsDownloadOpen(false);
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF.", { id: toastId });
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/v/${encodeURIComponent(initialData.publicId)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Emergency profile link copied");
    } catch {
      toast.error("Could not copy the link. Open the public profile to copy its address.");
    }
  };

  return (
    <div className="min-h-dvh text-white">
      <nav className="site-header border-b border-white/10 sticky z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-indigo-400/10">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="font-black font-heading tracking-tight text-xl text-white">
              Pulse<span className="text-accent">ID</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={event => { editTrigger.current = event.currentTarget; setIsEditModalOpen(true); }}
              className="flex min-h-11 items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors text-[11px] font-black uppercase tracking-widest text-white/80 hover:text-white shadow-sm"
              aria-label="Edit card"
            >
              <Edit3 className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline">Edit Card</span>
            </button>
            <div className="w-px h-6 bg-slate-200 hidden sm:block" />
            <button 
              onClick={() => signOut()}
              className="grid min-h-11 min-w-11 place-items-center p-2 hover:bg-destructive/10 rounded-xl transition-colors group"
              aria-label="Log out"
            >
              <LogOut className="w-5 h-5 text-slate-400 group-hover:text-destructive" />
            </button>
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-12">
          <div className="min-w-0 lg:col-span-2 space-y-6 sm:space-y-8">
            <div className="space-y-1 sm:space-y-2">
              <h1 className="text-3xl sm:text-4xl font-black font-heading tracking-tight leading-tight text-white">Your emergency card</h1>
              <p className="text-white/50 text-sm font-medium">{isProfileIncomplete ? 'Complete your profile to share or download your card.' : 'Preview, download or share your emergency card.'}</p>
              
              {isProfileIncomplete && (
                <div
                  className="mt-4 p-4 bg-indigo-400/15 border border-indigo-400/30 rounded-2xl flex items-start gap-3"
                >
                  <Shield className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Profile Incomplete</p>
                    <p className="text-[11px] text-accent/80 font-medium leading-relaxed">
                      Missing details include {missingFields.join(", ")}.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0 bg-card rounded-[2.5rem] sm:rounded-[3rem] p-4 sm:p-8 flex flex-col items-center border border-white/8 shadow-2xl shadow-black/30 w-full overflow-hidden">
              <div className="w-full max-w-[480px]">
                <EmergencyCard data={initialData} theme={cardTheme} />
              </div>

              <div className="mt-3 w-full max-w-md" role="group" aria-label="Card color theme">
                <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Card color theme</p>
                <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-background/70 p-1.5">
                  {cardThemes.map(({ id, label, icon: Icon }) => (
                    <button key={id} type="button" aria-pressed={cardTheme === id} disabled={isExporting} onClick={() => chooseCardTheme(id)} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors disabled:cursor-wait ${cardTheme === id ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />{label}
                    </button>
                  ))}
                </div>
              </div>
              {instructionPages.length > 1 && <p className="mt-3 max-w-md text-center text-xs leading-relaxed text-muted-foreground">Your full special instructions are included on {instructionPages.length} numbered wallet-size backs in the download.</p>}

              <div className="flex flex-col gap-4 w-full max-w-md mt-4 sm:mt-8">
                <div className="relative w-full" ref={dropdownRef}>
                  <button 
                    aria-expanded={isDownloadOpen}
                  onKeyDown={event => { if (event.key === "Escape") setIsDownloadOpen(false); }}
                  onClick={() => !isProfileIncomplete && setIsDownloadOpen(!isDownloadOpen)}
                    disabled={isProfileIncomplete || isExporting}
                    className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-primary text-white rounded-2xl text-sm font-bold transition-colors shadow-[0_10px_20px_-10px_rgba(67,88,217,0.4)] ${isDownloadOpen ? 'ring-2 ring-primary/50' : ''} ${isProfileIncomplete ? 'opacity-50 grayscale cursor-not-allowed shadow-none' : 'cursor-pointer hover:bg-indigo-700'}`}
                  >
                    {isExporting ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> : <Download className="w-5 h-5" />}
                    <span>{isExporting ? "Preparing card…" : "Download Your Card"}</span>
                    <ChevronDown className={`w-5 h-5 ml-1 transition-transform duration-300 ${isDownloadOpen ? 'rotate-180' : ''}`} />
                  </button>

                    {isDownloadOpen && (
                      <div
                        className="ui-popover mt-2 w-full p-2 bg-card border border-white/10 rounded-[1.5rem] shadow-2xl z-[60] overflow-hidden"
                      >
                        <div className="flex flex-col gap-1">
                          <button
                            disabled={isExporting}
                            onClick={() => {
                              handleDownloadPDF();
                            }}
                            className="flex items-center gap-3 p-4 hover:bg-white/5 rounded-xl transition-colors group text-left w-full cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-lg bg-red-500/15 flex items-center justify-center text-red-200 transition-colors">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-white">Download PDF Document</span>
                              <span className="text-[10px] text-muted-foreground font-medium">Ready for high-quality printing</span>
                            </div>
                          </button>

                          <div className="h-px bg-white/10 mx-2" />

                          <button
                            disabled={isExporting}
                            onClick={() => {
                              handleDownloadPNG();
                            }}
                            className="flex items-center gap-3 p-4 hover:bg-white/5 rounded-xl transition-colors group text-left w-full cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-accent transition-colors">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-white">Export PNG Images</span>
                              <span className="text-[10px] text-muted-foreground font-medium">Front & Back high-res files</span>
                            </div>
                          </button>
                        </div>
                      </div>
                    )}

                </div>

                {/* Edit Button */}
                <button 
                  onClick={event => { editTrigger.current = event.currentTarget; setIsEditModalOpen(true); }}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-[1.5rem] shadow-sm transition-colors cursor-pointer font-bold text-sm "
                >
                  <Edit3 className="w-5 h-5 text-accent" />
                  <span>Edit Medical Record</span>
                </button>

                <button 
                  onClick={() => !isProfileIncomplete && handleShare()}
                  disabled={isProfileIncomplete}
                  className={`w-full relative overflow-hidden group p-4 bg-white/5 border border-white/10 rounded-[1.5rem] shadow-sm transition-colors ${isProfileIncomplete ? 'opacity-40 grayscale cursor-not-allowed font-medium' : 'hover:bg-white/10 cursor-pointer'}`}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-accent transition-transform duration-300 ${!isProfileIncomplete && 'group-hover:scale-110'}`}>
                      <Share2 className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className={`text-sm font-bold text-white transition-colors ${!isProfileIncomplete && 'group-hover:text-indigo-200'}`}>Copy emergency profile link</span>
                      <span className="text-[10px] text-muted-foreground font-medium">Anyone with this link can view the emergency profile.</span>
                    </div>
                  </div>

                </button>
              </div>

              {isExporting && <div aria-hidden="true" className="fixed -left-[4000px] top-0 pointer-events-none opacity-0">
                <div style={{ width: '480px' }}>
                  <EmergencyCard data={initialData} theme={cardTheme} forcedSide="front" priority={true} disableResponsive={true} innerRef={frontRef} />
                </div>
                {instructionPages.map((_, index) => <div key={index} style={{ width: '480px' }} className="mt-4">
                  <EmergencyCard data={initialData} theme={cardTheme} forcedSide="back" instructionPage={index} priority={true} disableResponsive={true} innerRef={node => { backRefs.current[index] = node; }} />
                </div>)}
              </div>}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card rounded-[2.5rem] p-8 border border-white/8 shadow-2xl shadow-black/30 relative overflow-hidden group" >

              
              <h3 className="text-lg font-black font-heading mb-8 flex items-center gap-2 text-white">
                <Shield className="w-4 h-4 text-accent" />
                <span className="tracking-tight uppercase text-xs">Current Status</span>
              </h3>
              
              <div className="grid grid-cols-1 gap-4">
                <StatusCard 
                  icon={<Droplets className="w-4 h-4 text-accent fill-primary/10" />}
                  label="Blood Group" 
                  value={initialData.bloodGroup} 
                />
                <StatusCard 
                  icon={<Calendar className="w-4 h-4 text-indigo-600" />}
                  label="Date of Birth" 
                  value={initialData.dob || "Not Set"} 
                />
                <StatusCard 
                  icon={<Phone className="w-4 h-4 text-emerald-600 fill-emerald-600/10" />} 
                  label="Emergency Call" 
                  value={initialData.emergencyPhone} 
                />
                <div className="p-4 rounded-2xl border border-white/8 space-y-2" style={{background:'rgba(255,255,255,0.03)'}}>
                  <div className="flex items-center gap-2 text-[10px] font-black text-white/40 uppercase tracking-widest">
                    <Activity className="w-3.5 h-3.5" />
                    Key Medical Data
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {initialData.allergies.length > 0 ? (
                      initialData.allergies.map((a: string) => {
                        const isMed = a.startsWith('💊 ');
                        const displayName = isMed ? a.replace('💊 ', '') : a;
                        return (
                          <div key={a} className="relative">
                            {isMed && (
                              <div className="absolute -top-0.5 -left-0.5 z-10">
                                <div className="w-3.5 h-1.5 bg-blue-500 rounded-full shadow-sm border border-blue-100 flex items-center overflow-hidden rotate-[-35deg] relative">
                                  <div className="w-1/2 h-full bg-blue-500" />
                                  <div className="w-1/2 h-full bg-white" />
                                </div>
                              </div>
                            )}
                            <span 
                              className={`px-2 py-1 rounded-md text-[10px] font-bold border flex items-center gap-1 ${
                                isMed 
                                  ? 'bg-indigo-400/10 text-indigo-200 border-indigo-400/20 pl-3'
                                  : 'bg-red-500/10 text-red-300 border-red-500/20'
                              }`}
                            >
                              {displayName}
                            </span>
                          </div>
                        );
                      })
                    ) : <span className="text-[10px] text-white/30 italic font-medium">No Allergies</span>}
                  </div>
                </div>
              </div>

              <button 
                onClick={event => { editTrigger.current = event.currentTarget; setIsEditModalOpen(true); }}
                className="w-full mt-8 py-4 bg-white/5 hover:bg-white/8 rounded-2xl text-white/60 text-sm font-bold transition-colors border border-white/8 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <Edit3 className="w-4 h-4" /> Edit Medical Record
              </button>
            </div>

            <div className="ui-card-hover border border-indigo-400/12 rounded-[2.5rem] p-8 relative overflow-hidden group shadow-2xl shadow-black/30" style={{background: 'rgba(168,184,255,0.06)'}}>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-indigo-100 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-accent" />
                </div>
                <h4 className="font-bold text-sm tracking-tight text-indigo-200">Public emergency profile</h4>
              </div>

              <p className="text-[11px] text-indigo-200/70 font-medium leading-relaxed mb-6 italic opacity-90">
                This is the live profile that first responders will see when scanning your digital identity card.
              </p>

              <div className="space-y-3">
                <button 
                  onClick={() => !isProfileIncomplete && window.open(`${window.location.origin}/v/${encodeURIComponent(initialData.publicId)}`, '_blank', 'noopener,noreferrer')}
                  disabled={isProfileIncomplete}
                  className={`w-full py-4 bg-primary text-white text-xs font-bold rounded-2xl shadow-[0_10px_20px_-10px_rgba(67,88,217,0.4)] transition-colors flex items-center justify-center gap-2 ${isProfileIncomplete ? 'opacity-50 grayscale cursor-not-allowed shadow-none' : 'hover:bg-indigo-700 cursor-pointer'}`}
                >
                  Preview public profile <ExternalLink className="w-4 h-4" />
                </button>
                

              </div>
            </div>
          </div>
        </div>
      </div>
      {isEditModalOpen && (
        <EditRecordModal 
          isOpen={isEditModalOpen} 
          onClose={() => { setIsEditModalOpen(false); editTrigger.current?.focus(); }}
          initialData={initialData} 
        />
      )}
    </div>
  );
}

function StatusCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="p-4 rounded-2xl border border-white/6 flex items-center justify-between group/card transition-colors  hover:border-white/12" style={{background: 'rgba(255,255,255,0.02)'}}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest leading-none mb-1">{label}</span>
          <span className="text-sm font-black tracking-tight text-white">{value}</span>
        </div>
      </div>
    </div>
  );
}

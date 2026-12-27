import Link from "next/link";
import { Heart, Shield, Zap, QrCode, Activity, ArrowRight, UserPlus, Sparkles, AlertCircle, FileText } from "lucide-react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();
  
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col min-h-screen text-white">
      {/* Landing Page Navbar — glass over fixed bg */}
      <header className="site-header sticky z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-16 sm:min-h-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-teal-400/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="font-black font-heading tracking-tight text-lg sm:text-xl text-white">
              Pulse<span className="text-accent">ID</span>
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-5">
            <Link 
              href="/login" 
              className="px-2 min-h-11 flex items-center whitespace-nowrap text-sm font-bold text-white/85 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/register" 
              className="min-h-11 px-2.5 sm:px-5 flex items-center whitespace-nowrap bg-primary hover:bg-teal-800 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-400/30 hover:shadow-teal-400/40"
            >
              Create card
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section — transparent, bg comes from fixed layout layer */}
      <section className="relative py-12 sm:py-24 lg:py-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="mx-auto max-w-4xl text-balance font-heading text-[clamp(2.25rem,8vw,4.75rem)] font-extrabold leading-[1.08] tracking-tight">
            Your emergency medical card, <span className="text-accent">ready to share</span>
          </h1>

          <p className="mx-auto mt-5 mb-7 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:mt-7 sm:mb-9 sm:text-xl">
            Give first responders quick access to your allergies, medications, and emergency contact with a QR code you can carry.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <Link 
              href="/register" 
              className="px-8 py-5 bg-primary text-white rounded-2xl font-bold hover:bg-teal-800 transition-all w-full text-center shadow-lg shadow-teal-400/30 flex items-center justify-center gap-2 group"
            >
              Create your emergency card <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid — glass panels */}
      <section className="py-12 sm:py-20 border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-3">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-accent">Key Benefits</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">Engineered for Rapid Assistance</h2>
            <p className="text-muted-foreground font-medium">Designed alongside medical guidelines to ensure EMTs and doctors get critical facts immediately.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<Zap className="w-6 h-6 text-accent" />}
              title="Instant Scan System"
              description="EMTs can scan your card's QR code using any smartphone to instantly see your blood type, chronic conditions, and allergies."
            />
            <FeatureCard 
              icon={<Shield className="w-6 h-6 text-teal-400" />}
              title="Private document storage"
              description="Your emergency profile is public. New medical history attachments are visible from your own dashboard."
            />
            <FeatureCard 
              icon={<QrCode className="w-6 h-6 text-white/70" />}
              title="Wallet-Ready & Print"
              description="Save your card as an image or download a wallet-sized PDF to print."
            />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-12 sm:py-20 border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-3">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-accent">Process Flow</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">How PulseID Protects You</h2>
            <p className="text-muted-foreground font-medium">Three simple steps to secure your clinical identity and prepare for unexpected emergencies.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-12 relative">
            <StepItem 
              num="01"
              icon={<UserPlus className="w-6 h-6 text-accent" />}
              title="Fill Out Vitals Profile"
              description="Enter your biological gender, blood group, chronic diseases, current medication details, and allergy warnings."
            />
            <StepItem 
              num="02"
              icon={<FileText className="w-6 h-6 text-teal-400" />}
              title="Generate Scannable Card"
              description="Our system automatically formats a clean, medical-grade card preview with a unique QR code linked to your public emergency page."
            />
            <StepItem 
              num="03"
              icon={<Sparkles className="w-6 h-6 text-red-400" />}
              title="First Responders Scan"
              description="In an emergency event, responders scan the physical card to immediately view vital data and speed up triage decisions."
            />
          </div>
        </div>
      </section>
      
      {/* Card Preview Section */}
      <section className="py-12 sm:py-20 border-t border-white/8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          <div className="flex-1 text-left space-y-6">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-accent">Card Interface</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-white font-heading leading-tight">
              The Card That <br/> Speaks For You.
            </h2>
            <p className="text-white/55 leading-relaxed font-medium text-lg">
              When communication is impossible, your physical medical pass ensures doctors, EMTs, and good samaritans know exactly how to handle your treatment.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                { label: 'One-tap emergency call', icon: <Heart className="w-4 h-4 text-accent fill-sky-400/20" /> },
                { label: 'Allergy warning badges', icon: <AlertCircle className="w-4 h-4 text-red-400 fill-red-400/10" /> },
                { label: 'Blood group indicator', icon: <Activity className="w-4 h-4 text-teal-400" /> },
                { label: 'Printed wallet pass size', icon: <QrCode className="w-4 h-4 text-white/60" /> }
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 text-white/70 font-semibold text-sm">
                  <div className="w-8 h-8 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center" style={{background:'rgba(255,255,255,0.08)'}}>
                    {item.icon}
                  </div>
                  {item.label}
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex-1 w-full flex justify-center">
            <div className="rounded-[2.5rem] p-5 sm:p-8 min-h-52 sm:aspect-[1.58/1] w-full max-w-md shadow-2xl relative overflow-hidden group border border-white/15 bg-gradient-to-br from-teal-700 via-cyan-900 to-slate-900 text-white transform hover:scale-[1.02] transition-transform duration-300">
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 blur-[40px] rounded-full" />
              <div className="absolute top-8 right-8">
                <QrCode className="w-20 h-20 text-white opacity-30 group-hover:opacity-60 transition-opacity" />
              </div>
              <div className="h-full flex flex-col justify-between relative z-10">
                <div>
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/20 mb-3 sm:mb-6 flex items-center justify-center shadow-inner">
                    <Activity className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-black font-heading tracking-tight">John Doe</h3>
                  <p className="text-[10px] uppercase tracking-widest text-sky-200 font-bold mt-1">EMERGENCY ID: #PULSE-99</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <div className="px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/20 text-white text-[10px] font-black uppercase tracking-wider">A POSITIVE</div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-red-500/25 border border-red-500/30 text-red-200 text-[10px] font-black uppercase tracking-wider">ALLERGIC: NUTS</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 py-12 text-center" style={{background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(12px)'}}>
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-black font-heading tracking-tight text-lg text-white">
              Pulse<span className="text-accent">ID</span>
            </span>
          </div>
          <p className="text-xs text-white/35 max-w-xl mx-auto leading-relaxed font-medium">
            PulseID is a secure clinical digital information pass. We prioritize security and encryption protocols. 
            Medical records listed on public QR endpoints are solely managed and consented to by the profile owner.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-[11px] text-white/25 font-bold uppercase tracking-wider">
            <span>&copy; 2026 PulseID. All rights reserved.</span>
            <span className="hidden sm:inline">•</span>
            <Link href="/privacy" className="hover:text-white/60 transition-colors underline">Privacy Policy & Disclaimer</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-3xl border border-white/10 hover:border-teal-400/30 transition-all duration-300 cursor-default group" style={{background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)'}}>
      <div className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center mb-6 group-hover:border-teal-400/30 transition-colors" style={{background: 'rgba(255,255,255,0.08)'}}>
        {icon}
      </div>
      <h3 className="text-xl font-extrabold text-white mb-3 tracking-tight font-heading">{title}</h3>
      <p className="text-white/50 text-sm leading-relaxed font-medium">
        {description}
      </p>
    </div>
  );
}

function StepItem({ num, icon, title, description }: { num: string, icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="relative space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center" style={{background: 'rgba(255,255,255,0.07)'}}>
          {icon}
        </div>
        <div className="text-3xl font-black text-white/15 font-heading tracking-tight">{num}</div>
      </div>
      <h3 className="text-lg font-black text-white tracking-tight font-heading">{title}</h3>
      <p className="text-white/50 text-sm leading-relaxed font-medium">{description}</p>
    </div>
  );
}

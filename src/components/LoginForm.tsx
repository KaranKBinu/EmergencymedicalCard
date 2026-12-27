"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ArrowRight, Activity, Home, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";

export default function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid email or password");
      } else {
        toast.success("Welcome back!");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start sm:justify-center gap-4 p-4 sm:p-6 sm:pt-20 bg-transparent relative overflow-hidden">
      {/* Back to Home Button */}
      <Link
        href="/"
        className="self-start sm:absolute sm:top-5 sm:left-6 flex min-h-11 items-center gap-2 px-4 py-2 text-xs font-semibold text-white/60 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl transition-all shadow-sm backdrop-blur-sm z-50"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Back to Home</span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-dark p-4 sm:p-7 md:p-10 rounded-2xl sm:rounded-[2rem] shadow-2xl"
      >
        <div className="text-center mb-5 sm:mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/20 shadow-sm"
          >
            <Activity className="w-7 h-7 text-accent" />
          </motion.div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-accent">Clinical Portal</span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-2 font-heading">Sign In to PulseID</h1>
          <p className="text-slate-400 text-sm mt-1.5 font-medium">Access your secure emergency medical profile.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <InputGroup icon={<Mail className="w-5 h-5" />} label="Email" id="email">
              <input 
                id="email"
                type="email" name="email" value={formData.email} onChange={handleChange}
                className="w-full bg-transparent border-none outline-none text-base text-white placeholder:text-slate-500"
                placeholder="name@example.com" required 
              />
            </InputGroup>
            <InputGroup icon={<Lock className="w-5 h-5" />} label="Password" id="password">
              <div className="relative flex items-center w-full flex-1">
                <input 
                  id="password"
                  type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange}
                  className="w-full bg-transparent border-none outline-none text-base text-white placeholder:text-slate-500 pr-8"
                  placeholder="Enter Password" required 
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-0 text-slate-400 hover:text-white transition-colors focus:outline-none flex items-center justify-center h-full">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </InputGroup>
          </div>

          <motion.button 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit" disabled={loading}
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-teal-800 transition-all disabled:opacity-50 shadow-lg shadow-teal-400/20 mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Authenticating...
              </span>
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-sm text-slate-400 font-medium">
            Don&apos;t have an account? <Link href="/register" className="text-primary font-bold hover:underline underline-offset-4">Create PulseID</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function InputGroup({ icon, label, children, id }: { icon: React.ReactNode, label: string, children: React.ReactNode, id: string }) {
  return (
    <div className="space-y-2 text-left">
      <label htmlFor={id} className="text-[10px] uppercase font-bold text-slate-400 tracking-[0.15em] ml-1">{label}</label>
      <div className="flex items-center gap-3.5 px-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl focus-within:border-primary/50 focus-within:bg-white/10 transition-all duration-300">
        <div className="text-slate-400">
          {icon}
        </div>
        {children}
      </div>
    </div>
  );
}



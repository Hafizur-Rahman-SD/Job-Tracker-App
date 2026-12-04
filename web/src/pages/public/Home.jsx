import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  BookOpen,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  Play,
  CheckCircle2,
  UserPlus,
  LogIn,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import HeroScene3D from '../../components/HeroScene3D';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';

const PREVIEW_TABS = {
  jobs: [
    { role: 'Senior Full-Stack Engineer', company: 'Vercel', stage: 'Interview', salary: '$150k' },
    { role: 'Backend Node.js Developer', company: 'Supabase', stage: 'Offer', salary: '$135k' },
    { role: 'React + Express Engineer', company: 'Pathao Tech', stage: 'Applied', salary: 'BDT 160k' },
  ],
  courses: [
    { title: 'System Design & Distributed DBs', platform: 'Frontend Masters', progress: 68 },
    { title: 'Three.js & WebGL Design', platform: 'Three.js Journey', progress: 45 },
    { title: 'Node.js Production Security', platform: 'Udemy', progress: 100 },
  ],
};

export default function Home() {
  const { loginAsDemo } = useAuth();
  const { lang } = useLang();
  const navigate = useNavigate();
  const [previewTab, setPreviewTab] = useState('jobs');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const isBn = lang === 'bn';

  const handleDemo = (role = 'USER') => {
    loginAsDemo(role);
    navigate(role === 'ADMIN' ? '/admin' : '/dashboard');
  };

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = -((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setTilt({ x: y, y: x });
  };

  return (
    <PublicLayout>
      {/* Hero with Subtle Three.js 3D Particle Terrain Backdrop */}
      <section className="relative overflow-hidden border-b border-border-light dark:border-border-dark">
        <div className="absolute inset-0 opacity-70 dark:opacity-80">
          <HeroScene3D variant="hero" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-canvas-light/30 via-canvas-light/75 to-canvas-light dark:from-canvas-dark/30 dark:via-canvas-dark/80 dark:to-canvas-dark pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border-light dark:border-border-dark bg-white/90 dark:bg-surface-dark/90 backdrop-blur text-xs font-mono text-slate-700 dark:text-zinc-300 shadow-subtle">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                {isBn
                  ? 'Job Tracker + Course Track — এখন একসাথে'
                  : 'v2.0 • Job Tracker + Course Track Unified'}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
                {isBn ? (
                  <>
                    প্রতিটি চাকরির আবেদন ও কোর্স—
                    <span className="text-teal-600 dark:text-teal-400">এক জায়গায়।</span>
                  </>
                ) : (
                  <>
                    Track every application.
                    <br />
                    <span className="text-teal-600 dark:text-teal-400">Master every skill.</span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-300 max-w-xl leading-relaxed">
                {isBn
                  ? 'আপনি কবে, কোথায়, কোন চাকরিতে আবেদন করেছেন, ইন্টারভিউ কবে, এবং কোন কোর্স কতটুকু শেষ করেছেন—সবকিছু গুছিয়ে রাখার জন্য একটি আধুনিক ও ফ্রি Full-Stack ওয়ার্কস্পেস।'
                  : 'A structured workspace for students, job seekers, and developers to track applications, schedule interviews, and monitor course progress—backed by Express.js, PostgreSQL, and RBAC.'}
              </p>

              {/* Primary CTAs — Clear Demo + Login/Register */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button onClick={() => handleDemo('USER')} className="tf-btn-primary px-5 py-3 shadow-elevated">
                  <Play className="w-4 h-4 fill-current" />
                  {isBn ? 'লাইভ ডেমো দেখুন' : 'Launch Live Demo'}
                </button>
                <button onClick={() => handleDemo('ADMIN')} className="tf-btn-secondary px-5 py-3">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  {isBn ? 'অ্যাডমিন প্যানেল' : 'Admin Demo'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  <UserPlus className="w-4 h-4" />
                  {isBn ? 'ফ্রি অ্যাকাউন্ট খুলুন' : 'Create Free Account'}
                </Link>
                <span className="text-slate-300 dark:text-zinc-700">|</span>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <LogIn className="w-4 h-4" />
                  {isBn ? 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন' : 'Already have an account? Login'}
                </Link>
              </div>
            </motion.div>

            {/* Right Interactive 3D-Tilt Live Workspace Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              onMouseMove={handleCardMove}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.18s ease-out',
              }}
              className="lg:col-span-6"
            >
              <div className="tf-card overflow-hidden shadow-elevated border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-[#111215]/95 backdrop-blur-md">
                {/* Window Chrome */}
                <div className="px-4 py-3 border-b border-border-light dark:border-border-dark flex items-center justify-between bg-slate-50/80 dark:bg-zinc-900/80">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] font-mono text-slate-400">
                      trackflow.app/workspace
                    </span>
                  </div>
                  <div className="inline-flex rounded-md bg-slate-200/70 dark:bg-zinc-800 p-0.5 text-[11px] font-semibold">
                    <button
                      onClick={() => setPreviewTab('jobs')}
                      className={`px-2.5 py-1 rounded ${
                        previewTab === 'jobs'
                          ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {isBn ? 'জব পাইপলাইন' : 'Jobs'}
                    </button>
                    <button
                      onClick={() => setPreviewTab('courses')}
                      className={`px-2.5 py-1 rounded ${
                        previewTab === 'courses'
                          ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {isBn ? 'কোর্স ট্র্যাক' : 'Courses'}
                    </button>
                  </div>
                </div>

                {/* Live Interactive Preview Body */}
                <div className="p-5 space-y-3">
                  {previewTab === 'jobs' ? (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>{isBn ? 'সাম্প্রতিক আবেদনসমূহ' : 'Active Pipeline Preview'}</span>
                        <span className="font-mono text-teal-600 dark:text-teal-400">
                          33% Interview Rate
                        </span>
                      </div>
                      {PREVIEW_TABS.jobs.map((item) => (
                        <div
                          key={item.role}
                          className="p-3 rounded-lg border border-border-light dark:border-border-dark flex items-center justify-between hover:border-teal-500/50 transition-colors bg-canvas-light/50 dark:bg-zinc-900/40"
                        >
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.role}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-zinc-400">
                              {item.company} • <span className="font-mono">{item.salary}</span>
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${
                              item.stage === 'Offer'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                                : item.stage === 'Interview'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                                : 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                            }`}
                          >
                            {item.stage}
                          </span>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>{isBn ? 'চলমান কোর্স ও স্কিল' : 'Course Progress Preview'}</span>
                        <span className="font-mono text-teal-600 dark:text-teal-400">
                          Course Track Merged
                        </span>
                      </div>
                      {PREVIEW_TABS.courses.map((c) => (
                        <div
                          key={c.title}
                          className="p-3 rounded-lg border border-border-light dark:border-border-dark space-y-2 bg-canvas-light/50 dark:bg-zinc-900/40"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {c.title}
                            </span>
                            <span className="font-mono text-teal-600 dark:text-teal-400">
                              {c.progress}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                            <div
                              className="h-full bg-teal-600 dark:bg-teal-400 rounded-full"
                              style={{ width: `${c.progress}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-slate-500">{c.platform}</div>
                        </div>
                      ))}
                    </>
                  )}

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-border-light dark:border-border-dark">
                    <span>{isBn ? 'কার্ডের ওপর মাউস ঘুরিয়ে দেখুন' : 'Interactive 3D Tilt Preview'}</span>
                    <button
                      onClick={() => handleDemo('USER')}
                      className="text-teal-600 dark:text-teal-400 font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      {isBn ? 'সম্পূর্ণ অ্যাপ খুলুন' : 'Open Full App'} <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Simple 3-Step Guide for Everyone */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400">
            {isBn ? 'কীভাবে কাজ করে' : 'How It Works'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            {isBn
              ? '৩টি সহজ ধাপে আপনার ক্যারিয়ার ও শেখার হিসাব রাখুন'
              : 'Organize your job search & upskilling in 3 steps'}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: isBn ? 'অ্যাকাউন্ট খুলুন বা ডেমো দেখুন' : 'Sign Up or Try Live Demo',
              desc: isBn
                ? 'Google বা Email দিয়ে ১ ক্লিকে ফ্রি অ্যাকাউন্ট খুলুন, অথবা লগইন ছাড়াই ডেমো বাটনে ক্লিক করে ভেতরটা দেখুন।'
                : 'Register free with Google/Email or click Live Demo to explore pre-loaded jobs, courses, and analytics.',
            },
            {
              step: '02',
              title: isBn ? 'জব ও কোর্স যোগ করুন' : 'Log Jobs, Interviews & Courses',
              desc: isBn
                ? 'কোন কোম্পানিতে কত তারিখে আবেদন করলেন, কোন CV দিলেন ও কোন কোর্স কত % শেষ হলো সব সেভ রাখুন।'
                : 'Drag cards across Kanban stages, attach interview meeting links, and track course completion percentages.',
            },
            {
              step: '03',
              title: isBn ? 'অ্যানালিটিক্স ও ফলো-আপ' : 'Track Progress & Land Offers',
              desc: isBn
                ? 'ড্যাশবোর্ডে রেসপন্স রেট দেখুন, CSV রিপোর্ট নামান এবং সময়মতো ফলো-আপ করে অফার জিতুন।'
                : 'Monitor response rates with Recharts, match JDs with AI, and export clean CSV reports anytime.',
            },
          ].map((s) => (
            <motion.div
              key={s.step}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="tf-card p-6 space-y-2.5 hover:border-teal-500/50 transition-colors"
            >
              <span className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">
                STEP {s.step}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{s.title}</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FeatureCard
            icon={Briefcase}
            title={isBn ? 'Kanban জব পাইপলাইন' : 'Kanban Job Pipeline'}
            desc={
              isBn
                ? 'Wishlist থেকে Offer পর্যন্ত Drag & Drop বোর্ড, স্যালারি নোট ও CV ভার্সন ট্র্যাকিং।'
                : 'Drag & drop across 6 stages with salary notes, source tracking, and table view.'
            }
          />
          <FeatureCard
            icon={CalendarClock}
            title={isBn ? 'ইন্টারভিউ শিডিউলার' : 'Interview Scheduler'}
            desc={
              isBn
                ? 'প্রতিটি জবের সাথে ইন্টারভিউয়ের তারিখ, সময়, Zoom লিংক ও HR ইমেইল যুক্ত রাখুন।'
                : 'Link rounds directly to job cards with meeting links, dates, and prep notes.'
            }
          />
          <FeatureCard
            icon={BookOpen}
            title={isBn ? 'Course Track (শেখার হিসাব)' : 'Course & Skill Tracker'}
            desc={
              isBn
                ? 'Udemy, Coursera বা YouTube কোর্সের প্রগ্রেস % ও সার্টিফিকেট লিংক সেভ রাখুন।'
                : 'Merged from Course Track: monitor courses, completion %, and certificate links.'
            }
          />
          <FeatureCard
            icon={Sparkles}
            title={isBn ? 'AI জব ডেসক্রিপশন ম্যাচ' : 'AI Job Matcher'}
            desc={
              isBn
                ? 'জব পোস্ট পেস্ট করলে আপনার স্কিলের সাথে কত % ম্যাচ করে তা তাৎক্ষণিক দেখুন।'
                : 'Paste any job description to score skill match and surface missing keywords.'
            }
          />
          <FeatureCard
            icon={ShieldCheck}
            title={isBn ? 'Admin কন্ট্রোল সেন্টার' : 'Admin Control Center'}
            desc={
              isBn
                ? 'ইউজার রোল (USER/ADMIN), ব্লক/আনব্লক, সার্ভার-DB হেলথ এবং সিকিউরিটি লগ মনিটরিং।'
                : 'Full RBAC oversight: manage users, block accounts, audit logs, and monitor DB health.'
            }
          />
          <motion.div
            whileHover={{ y: -4 }}
            className="tf-card p-6 flex flex-col justify-between bg-slate-900 dark:bg-zinc-900 text-white border-slate-800"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-teal-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% FREE 24/7
              </div>
              <h3 className="text-lg font-bold">
                {isBn ? 'এখনই ফ্রি ব্যবহার শুরু করুন' : 'Ready to organize your career?'}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {isBn
                  ? 'রিক্রুটার বা সাধারণ ইউজার—সবাই এক ক্লিকে ডেমো দেখতে বা ফ্রি অ্যাকাউন্ট খুলতে পারবেন।'
                  : 'Create your free account in seconds or launch the interactive demo immediately.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-5">
              <Link
                to="/signup"
                className="text-center rounded-lg bg-teal-500 text-slate-950 font-semibold py-2 text-xs hover:bg-teal-400 transition-colors"
              >
                {isBn ? 'রেজিস্টার' : 'Register'}
              </Link>
              <button
                onClick={() => handleDemo('USER')}
                className="rounded-lg border border-zinc-700 text-white font-semibold py-2 text-xs hover:bg-zinc-800 transition-colors"
              >
                {isBn ? 'লাইভ ডেমো' : 'Live Demo'}
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}

function FeatureCard({ icon: Icon, title, desc }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="tf-card p-6 hover:border-teal-500/50 transition-colors"
    >
      <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center mb-4">
        <Icon className="w-4 h-4" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

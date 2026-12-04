import PublicLayout from '../../layouts/PublicLayout';
import { Server, Database, Shield, Activity, Users, HelpCircle } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

export default function About() {
  const { lang } = useLang();
  const isBn = lang === 'bn';

  const stack = [
    {
      icon: Server,
      title: 'Express.js REST API',
      detail: isBn
        ? 'Helmet সিকিউরিটি, ডায়নামিক CORS, Zod ইনপুট ভ্যালিডেশন, Rate Limiting ও RBAC মিডলওয়্যার।'
        : 'Helmet security headers, dynamic CORS allowlist, Zod validation, rate limiting, and RBAC middleware.',
    },
    {
      icon: Database,
      title: 'Supabase PostgreSQL & Auth',
      detail: isBn
        ? 'Row Level Security (RLS), অটো-প্রোফাইল ট্রিগার, Email/Password এবং Google OAuth 2.0।'
        : 'Relational schema with Row Level Security (RLS), auto-profile triggers, and Google OAuth 2.0.',
    },
    {
      icon: Shield,
      title: 'Role-Based Access Control',
      detail: isBn
        ? 'USER, DEMO (Read-Only) এবং ADMIN রোল; অ্যাকাউন্ট ব্লক ও অ্যাক্টিভিটি অডিট লগিং।'
        : 'USER, DEMO (read-only), and ADMIN roles with activity audit logging and account suspension.',
    },
    {
      icon: Activity,
      title: '24/7 Free-Tier Keep-Alive',
      detail: isBn
        ? 'প্রতি ১০ মিনিটে /health পিংয়ের মাধ্যমে সার্ভার ও Supabase DB সবসময় অনলাইন রাখা হয়।'
        : 'Automated /health endpoint executes a lightweight DB check every 10 minutes to prevent pauses.',
    },
  ];

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        {/* Plain-Language Guide for Everyone */}
        <section className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400">
            <HelpCircle className="w-3.5 h-3.5" />
            {isBn ? 'ব্যবহারকারীর গাইড' : 'About TrackFlow'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isBn
              ? 'কেন এই অ্যাপটি বানানো হয়েছে এবং কারা ব্যবহার করতে পারবেন?'
              : 'Why TrackFlow exists & who it is built for.'}
          </h1>
          <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
            {isBn
              ? 'চাকরি খোঁজার সময় আমরা অনেকেই ভুলে যাই কবে কোন কোম্পানিতে আবেদন করেছিলাম, কোন CV দিয়েছিলাম বা ইন্টারভিউয়ের ফলো-আপ কবে। আবার পাশাপাশি স্কিল বাড়ানোর জন্য অনেক অনলাইন কোর্স শুরু করেও শেষের হিসাব থাকে না। TrackFlow এই দুটি সমস্যাকে একসাথে সমাধান করে।'
              : 'Job seekers often lose track of where they applied, which CV version they sent, or when to follow up—while also juggling online courses to level up their skills. TrackFlow merges Job Tracker and Course Track into one calm, organized workspace.'}
          </p>

          <div className="tf-card p-5 flex items-start gap-3.5 bg-teal-50/40 dark:bg-teal-950/20 border-teal-200/70 dark:border-teal-900/50">
            <Users className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
              <strong>{isBn ? 'কারা ব্যবহার করতে পারবেন?' : 'Who can use it?'}</strong>{' '}
              {isBn
                ? 'শিক্ষার্থী, ফ্রেশ গ্র্যাজুয়েট, সফটওয়্যার ডেভেলপার বা যেকোনো চাকরিপ্রার্থী—ফ্রি অ্যাকাউন্ট খুলে নিজের ডেটা আলাদাভাবে সেভ রাখতে পারবেন।'
                : 'Students, fresh graduates, developers, and any job seeker—each account has private, isolated storage secured by PostgreSQL Row Level Security.'}
            </div>
          </div>
        </section>

        {/* Technical Architecture Section (For Recruiters & Engineers) */}
        <section className="space-y-5 pt-6 border-t border-border-light dark:border-border-dark">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400">
              {isBn ? 'ডেভেলপার ও রিক্রুটারদের জন্য' : 'For Recruiters & Engineers'}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {isBn ? 'Full-Stack সিস্টেম আর্কিটেকচার' : 'Full-Stack System Architecture'}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {stack.map((item) => (
              <div key={item.title} className="tf-card p-6 space-y-2.5">
                <item.icon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}

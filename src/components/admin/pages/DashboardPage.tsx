import { useEffect, useState } from 'react';
import { Film, CheckCircle2, Mail, DollarSign, ArrowUpRight, Plus, Settings, FileText } from 'lucide-react';
import { supabase, type Inquiry } from '@/lib/supabase';
import { Card, CardBody, CardHeader } from '@/components/admin/Card';
import { Badge, StatusBadge } from '@/components/admin/Badge';
import { LoadingSpinner } from '@/components/admin/PageStates';
import { useReveal, useCountUp } from '@/hooks/useReveal';
import type { AdminPage } from '@/components/admin/AdminShell';

interface Stats {
  totalProjects: number;
  activeProjects: number;
  contactInquiries: number;
  monthlyRevenue: number;
}

interface CapabilityRow {
  id: string;
  label: string;
  video_url: string | null;
  embed_code: string | null;
  is_active: boolean;
  sort_order: number;
}

function StatCard({ icon, label, value, prefix, color, index }: {
  icon: React.ReactNode; label: string; value: number;
  prefix?: string; color: string; index: number;
}) {
  const { ref, visible } = useReveal();
  const count = useCountUp(value, 1500, visible);
  return (
    <div
      ref={ref}
      className={`reveal rounded-xl border border-white/[0.06] bg-ink-850/60 p-6 backdrop-blur-sm transition-all duration-700 ${visible ? 'reveal-visible' : ''}`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${color}`}>{icon}</div>
        <ArrowUpRight className="h-4 w-4 text-ink-600" />
      </div>
      <div className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
        {prefix}{count.toLocaleString()}
      </div>
      <div className="mt-1 text-xs font-medium uppercase tracking-wider text-ink-400">{label}</div>
    </div>
  );
}

export function DashboardPage({ onNavigate }: { onNavigate: (page: AdminPage) => void }) {
  const [stats, setStats]                     = useState<Stats | null>(null);
  const [recentProjects, setRecentProjects]   = useState<CapabilityRow[]>([]);
  const [recentInquiries, setRecentInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading]                 = useState(true);

  useEffect(() => {
    async function load() {
      /* Fetch from capabilities table (the "Projects" section) + inquiries */
      const [projRes, inqRes] = await Promise.all([
        supabase
          .from('capabilities')
          .select('id, label, video_url, embed_code, is_active, sort_order')
          .order('sort_order', { ascending: true }),
        supabase
          .from('inquiries')
          .select('*')
          .order('created_at', { ascending: false }),
      ]);

      const projects  = (projRes.data ?? []) as CapabilityRow[];
      const inquiries = inqRes.data ?? [];

      setStats({
        totalProjects:    projects.length,
        activeProjects:   projects.filter(p => p.is_active).length,
        contactInquiries: inquiries.filter((i) => i.status === 'new').length,
        monthlyRevenue:   0,
      });
      setRecentProjects(projects.slice(0, 4));
      setRecentInquiries(inquiries.slice(0, 4) as Inquiry[]);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  const quickActions: { label: string; icon: typeof Plus; page: AdminPage }[] = [
    { label: 'Add Project',     icon: Plus,     page: 'capabilities' },
    { label: 'View Inquiries',  icon: Mail,     page: 'inquiries'    },
    { label: 'Edit Content',    icon: FileText, page: 'content'      },
    { label: 'Settings',        icon: Settings, page: 'settings'     },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-white lg:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-400">Welcome back — here's what's happening at AURA AI.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Film        className="h-5 w-5 text-accent-400"  />} label="Total Projects"  value={stats?.totalProjects    ?? 0} color="border-accent-500/20  bg-accent-500/10"  index={0} />
        <StatCard icon={<CheckCircle2 className="h-5 w-5 text-emerald-400"/>} label="Active Projects" value={stats?.activeProjects    ?? 0} color="border-emerald-500/20 bg-emerald-500/10" index={1} />
        <StatCard icon={<Mail        className="h-5 w-5 text-sky-400"    />} label="New Inquiries"   value={stats?.contactInquiries  ?? 0} color="border-sky-500/20     bg-sky-500/10"     index={2} />
        <StatCard icon={<DollarSign  className="h-5 w-5 text-amber-400"  />} label="Monthly Revenue" value={stats?.monthlyRevenue    ?? 0} prefix="$" color="border-amber-500/20   bg-amber-500/10"   index={3} />
      </div>

      {/* Quick Actions */}
      <div className="mt-8 mb-8">
        <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.15em] text-ink-400">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => onNavigate(action.page)}
                className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-ink-850/60 px-4 py-3.5 text-sm font-medium text-ink-200 transition-all duration-300 hover:border-accent-500/20 hover:bg-ink-800 hover:text-white"
              >
                <Icon className="h-4 w-4 text-ink-400 transition-colors group-hover:text-accent-400" />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Projects + Inquiries */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Recent Projects — from capabilities table */}
        <Card>
          <CardHeader
            title="Recent Projects"
            action={
              <button
                onClick={() => onNavigate('capabilities')}
                className="text-xs font-medium text-accent-400 hover:text-accent-300"
              >
                View all →
              </button>
            }
          />
          <CardBody className="space-y-3">
            {recentProjects.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-400">No projects yet.</p>
            ) : (
              recentProjects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-4 rounded-lg border border-white/[0.04] bg-white/[0.01] p-3 transition-colors hover:bg-white/[0.03]"
                >
                  {/* Video/link indicator */}
                  <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded bg-ink-900 border border-white/[0.06]">
                    <Film className="h-5 w-5 text-accent-400/60" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{p.label}</div>
                    <div className="truncate text-xs text-ink-400">
                      {p.embed_code ? '🔗 Has social link' : p.video_url ? '▶ Video' : 'No media'}
                    </div>
                  </div>
                  <Badge variant={p.is_active ? 'success' : 'default'}>
                    {p.is_active ? 'Active' : 'Hidden'}
                  </Badge>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* Recent Inquiries */}
        <Card>
          <CardHeader
            title="Recent Inquiries"
            action={
              <button
                onClick={() => onNavigate('inquiries')}
                className="text-xs font-medium text-accent-400 hover:text-accent-300"
              >
                View all →
              </button>
            }
          />
          <CardBody className="space-y-3">
            {recentInquiries.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-400">No inquiries yet.</p>
            ) : (
              recentInquiries.map((i) => (
                <div
                  key={i.id}
                  className="flex items-center gap-4 rounded-lg border border-white/[0.04] bg-white/[0.01] p-3 transition-colors hover:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{i.full_name}</div>
                    <div className="truncate text-xs text-ink-400">{i.project_type} · {i.budget}</div>
                  </div>
                  <StatusBadge status={i.status} />
                </div>
              ))
            )}
          </CardBody>
        </Card>

      </div>
    </div>
  );
}

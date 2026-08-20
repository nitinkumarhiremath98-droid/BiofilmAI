'use client';

import { useState } from 'react';
import {
  User,
  Bell,
  Palette,
  ShieldCheck,
  Database,
  Info,
  Mail,
  Smartphone,
  Lock,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardTitle, CardDescription, CardEyebrow } from '@/components/ui/Card';
import { Input, Toggle, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LogoMark } from '@/components/layout/Logo';

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'data', label: 'Data preferences', icon: Database },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'about', label: 'About', icon: Info },
];

export default function SettingsPage() {
  const [active, setActive] = useState('profile');
  const [prefs, setPrefs] = useState({
    notifyComplete: true,
    notifyFailure: true,
    notifyWeeklyDigest: false,
    notifyPush: true,
    notifyEmail: true,
    compactDensity: false,
    motionReduced: false,
    analyticsAnon: true,
    autoSaveDrafts: true,
    persistHistory: true,
  });

  function toggle(key: keyof typeof prefs) {
    setPrefs({ ...prefs, [key]: !prefs[key] });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-8">
        <p className="text-[11px] font-semibold tracking-widest uppercase text-primary">Settings</p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-ink">Account settings</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Manage your profile, notifications, appearance, and data preferences.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <nav className="rounded-lg border border-border bg-white p-2 sticky top-24">
            {sections.map((sec) => {
              const isActive = active === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActive(sec.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <sec.icon className="h-4 w-4" />
                  {sec.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="lg:col-span-9 space-y-5">
          {active === 'profile' && <ProfileSection />}
          {active === 'notifications' && (
            <NotificationsSection prefs={prefs} toggle={toggle} />
          )}
          {active === 'appearance' && (
            <AppearanceSection prefs={prefs} toggle={toggle} />
          )}
          {active === 'data' && <DataSection prefs={prefs} toggle={toggle} />}
          {active === 'security' && <SecuritySection />}
          {active === 'about' && <AboutSection />}
        </main>
      </div>
    </div>
  );
}

function ProfileSection() {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card padding="lg">
        <CardEyebrow>Profile</CardEyebrow>
        <CardTitle className="mt-1">Personal information</CardTitle>
        <CardDescription className="mt-1">
          Used to identify your research activity. Avoid sharing sensitive personal data.
        </CardDescription>

        <div className="mt-6 flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary-200 to-secondary/40 flex items-center justify-center text-base font-semibold text-primary-700">
            DR
          </div>
          <div>
            <Button size="sm" variant="outline">Upload photo</Button>
            <p className="text-[11px] text-ink-secondary mt-1.5">PNG or JPG, max 2MB.</p>
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          <Input label="Full name" defaultValue="Dr. Aparna Rao" />
          <Input label="Research role" defaultValue="Research Coordinator" />
          <Input label="Organization" defaultValue="BiofilmAI Research Lab" />
          <Input label="Email" type="email" defaultValue="aparna.rao@biofilmai.org" />
        </div>

        <div className="mt-6 flex gap-2">
          <Button>Save changes</Button>
          <Button variant="outline">Cancel</Button>
        </div>
      </Card>

      <Card padding="lg">
        <CardEyebrow>Account</CardEyebrow>
        <CardTitle className="mt-1">Account type & region</CardTitle>
        <div className="mt-4 grid sm:grid-cols-2 gap-4">
          <Select
            label="Account type"
            options={[
              { value: 'researcher', label: 'Researcher' },
              { value: 'student', label: 'Student' },
              { value: 'lab', label: 'Lab member' },
              { value: 'admin', label: 'Administrator' },
            ]}
            defaultValue="researcher"
          />
          <Select
            label="Region"
            options={[
              { value: 'in-bengaluru', label: 'Bengaluru, India' },
              { value: 'us', label: 'United States' },
              { value: 'eu', label: 'European Union' },
              { value: 'uk', label: 'United Kingdom' },
            ]}
            defaultValue="in-bengaluru"
          />
          <Select
            label="Preferred language"
            options={[
              { value: 'en', label: 'English' },
              { value: 'hi', label: 'हिन्दी' },
              { value: 'kn', label: 'ಕನ್ನಡ' },
            ]}
            defaultValue="en"
          />
          <Select
            label="Time zone"
            options={[
              { value: 'ist', label: 'Asia / Calcutta (UTC+5:30)' },
              { value: 'est', label: 'America / New York (UTC-5)' },
              { value: 'gmt', label: 'Europe / London (UTC+0)' },
            ]}
            defaultValue="ist"
          />
        </div>
      </Card>
    </div>
  );
}

function NotificationsSection({ prefs, toggle }: any) {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card padding="lg">
        <CardEyebrow>Notifications</CardEyebrow>
        <CardTitle className="mt-1">Analysis Alerts</CardTitle>
        <CardDescription className="mt-1">
          Choose how BiofilmAI notifies you when analyses complete or fail.
        </CardDescription>
        <div className="mt-5 space-y-4">
          <Toggle
            label="Analysis complete"
            description="Notify when a multimodal analysis returns a result."
            checked={prefs.notifyComplete}
            onChange={() => toggle('notifyComplete')}
          />
          <Toggle
            label="Analysis failed"
            description="Notify if the backend fails to produce an output."
            checked={prefs.notifyFailure}
            onChange={() => toggle('notifyFailure')}
          />
          <Toggle
            label="Weekly research digest"
            description="A weekly summary of recent activity and trends."
            checked={prefs.notifyWeeklyDigest}
            onChange={() => toggle('notifyWeeklyDigest')}
          />
        </div>
      </Card>
      <Card padding="lg">
        <CardEyebrow>Channels</CardEyebrow>
        <CardTitle className="mt-1">Where to notify you</CardTitle>
        <div className="mt-5 space-y-4">
          <Toggle
            label="In-app notifications"
            description="Show a notification badge inside BiofilmAI."
            checked={prefs.notifyPush}
            onChange={() => toggle('notifyPush')}
          />
          <Toggle
            label="Email notifications"
            description="Send updates to your registered email address."
            checked={prefs.notifyEmail}
            onChange={() => toggle('notifyEmail')}
          />
        </div>
      </Card>
    </div>
  );
}

function AppearanceSection({ prefs, toggle }: any) {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card padding="lg">
        <CardEyebrow>Appearance</CardEyebrow>
        <CardTitle className="mt-1">Theme & density</CardTitle>
        <CardDescription className="mt-1">
          Default theme is light. The interface is designed for high-readability biomedical use.
        </CardDescription>
        <div className="mt-5 grid sm:grid-cols-3 gap-3">
          <ThemeCard label="Light" active />
          <ThemeCard label="Light high-contrast" />
          <ThemeCard label="System" />
        </div>
        <div className="mt-6 space-y-4 border-t border-border-subtle pt-5">
          <Toggle
            label="Compact density"
            description="Reduce spacing across cards and tables."
            checked={prefs.compactDensity}
            onChange={() => toggle('compactDensity')}
          />
          <Toggle
            label="Reduce motion"
            description="Minimize transitions and animated elements."
            checked={prefs.motionReduced}
            onChange={() => toggle('motionReduced')}
          />
        </div>
      </Card>
    </div>
  );
}

function ThemeCard({ label, active }: { label: string; active?: boolean }) {
  return (
    <button
      type="button"
      className={`rounded-md border-2 p-3 text-left transition-all ${
        active ? 'border-primary bg-primary-50/60' : 'border-border bg-white hover:border-primary-300'
      }`}
    >
      <div className="h-16 rounded bg-gradient-to-br from-white to-surface-muted border border-border mb-2 relative">
        <div className="absolute top-2 left-2 h-2 w-8 rounded bg-primary" />
        <div className="absolute top-5 left-2 h-1.5 w-12 rounded bg-border" />
        <div className="absolute top-7 left-2 h-1.5 w-10 rounded bg-border" />
      </div>
      <p className="text-[13px] font-medium text-ink flex items-center gap-1.5">
        {label}
        {active && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
      </p>
    </button>
  );
}

function DataSection({ prefs, toggle }: any) {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card padding="lg">
        <CardEyebrow>Data preferences</CardEyebrow>
        <CardTitle className="mt-1">How data is stored and used</CardTitle>
        <div className="mt-5 space-y-4">
          <Toggle
            label="Save analysis drafts automatically"
            description="Resume incomplete forms after a refresh."
            checked={prefs.autoSaveDrafts}
            onChange={() => toggle('autoSaveDrafts')}
          />
          <Toggle
            label="Keep analysis history"
            description="Retain previous analyses on this device."
            checked={prefs.persistHistory}
            onChange={() => toggle('persistHistory')}
          />
          <Toggle
            label="Anonymous usage analytics"
            description="Helps improve BiofilmAI. No patient data is collected."
            checked={prefs.analyticsAnon}
            onChange={() => toggle('analyticsAnon')}
          />
        </div>
      </Card>

      <Card padding="lg">
        <CardEyebrow>Export</CardEyebrow>
        <CardTitle className="mt-1">Download your research data</CardTitle>
        <CardDescription className="mt-1">Get a JSON copy of analyses stored locally.</CardDescription>
        <div className="mt-4 flex gap-2">
          <Button variant="outline">Request export</Button>
          <Button variant="ghost">Delete local data</Button>
        </div>
      </Card>
    </div>
  );
}

function SecuritySection() {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card padding="lg">
        <CardEyebrow>Security</CardEyebrow>
        <CardTitle className="mt-1">Authentication</CardTitle>
        <CardDescription className="mt-1">
          The research prototype is designed for authenticated laboratory environments.
        </CardDescription>
        <div className="mt-5 space-y-4">
          <Input label="Password" type="password" defaultValue="••••••••••••" />
          <Input label="Confirm new password" type="password" placeholder="Confirm password" />
        </div>
        <div className="mt-5 flex items-center justify-between rounded-md bg-surface-muted/60 border border-border-subtle p-4">
          <div>
            <p className="text-sm font-medium text-ink flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-secondary" /> Two-factor authentication
            </p>
            <p className="text-xs text-ink-secondary">Recommended for research accounts.</p>
          </div>
          <Badge variant="success" size="sm" dot>Enabled</Badge>
        </div>
        <div className="mt-5 flex gap-2">
          <Button>Update password</Button>
          <Button variant="outline">Manage sessions</Button>
        </div>
      </Card>

      <Card padding="lg">
        <CardEyebrow>Privacy</CardEyebrow>
        <CardTitle className="mt-1">Research data boundaries</CardTitle>
        <CardDescription className="mt-1">
          BiofilmAI does not request patient names, addresses, or contact details. Only research
          identifiers and structured sample metadata are stored.
        </CardDescription>
      </Card>
    </div>
  );
}

function AboutSection() {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card padding="lg">
        <div className="flex items-center gap-4 pb-5 border-b border-border-subtle">
          <LogoMark size="lg" />
          <div>
            <CardTitle>BiofilmAI</CardTitle>
            <p className="text-sm text-ink-secondary">Multimodal Infection Intelligence</p>
            <Badge variant="info" size="sm" className="mt-2">v0.1.0 · Research preview</Badge>
          </div>
        </div>
        <dl className="mt-5 space-y-3 text-sm">
          <Row label="Frontend" value="Next.js · React · TypeScript · Tailwind" />
          <Row label="AI backend planned" value="Python · FastAPI · PyTorch" />
          <Row label="Architecture" value="Multimodal Transformer" />
          <Row label="Modalities" value="Microscopy · Spectroscopy · Genomics · Clinical" />
        </dl>
        <p className="mt-5 text-xs text-ink-secondary leading-relaxed">
          BiofilmAI is a research prototype. Outputs are computational predictions and are not
          intended to diagnose, treat, or rule out disease.
        </p>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 border-b border-border-subtle last:border-0">
      <dt className="text-ink-secondary text-[13px]">{label}</dt>
      <dd className="text-ink text-[13px] font-medium text-right">{value}</dd>
    </div>
  );
}

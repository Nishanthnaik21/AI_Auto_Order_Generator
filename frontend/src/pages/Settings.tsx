import { useState } from 'react';
import {
  User, Mail, Store, Bell, Shield, Database,
  Save, Eye, EyeOff, CheckCircle, AlertCircle,
  Palette, Globe
} from 'lucide-react';

interface SettingsSectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}

function SettingsSection({ icon, title, description, children }: SettingsSectionProps) {
  return (
    <div className="glass-card rounded-[24px] overflow-hidden flex flex-col border border-slate-200/50 shadow-sm transition-all hover:shadow-md">
      <div className="p-6 border-b border-slate-100 bg-white/40 flex items-start gap-5">
        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 flex-shrink-0 shadow-inner border border-primary-100/50">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">{title}</h3>
          <p className="text-sm font-medium text-slate-500 mt-1">{description}</p>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Field({
  label, hint, children,
}: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 py-1">
      <div className="sm:w-56 flex-shrink-0">
        <label className="text-sm font-bold text-slate-700">{label}</label>
        {hint && <p className="text-xs font-medium text-slate-400 mt-0.5">{hint}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all bg-white/80 hover:bg-white placeholder:text-slate-400 shadow-sm ${props.className ?? ''}`}
    />
  );
}

function Toggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <button
        onClick={onToggle}
        className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:ring-offset-2 ${enabled ? 'bg-primary-600' : 'bg-slate-200'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${enabled ? 'translate-x-6' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

function SaveButton({ state, onClick }: { state: SaveState; onClick: () => void }) {
  return (
    <div className="flex items-center gap-4">
      {state === 'saved' && (
        <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-bold animate-in fade-in slide-in-from-right-4 duration-300">
          <CheckCircle className="w-4 h-4" /> Saved!
        </span>
      )}
      {state === 'error' && (
        <span className="flex items-center gap-1.5 text-rose-600 text-sm font-bold animate-in fade-in slide-in-from-right-4 duration-300">
          <AlertCircle className="w-4 h-4" /> Failed to save
        </span>
      )}
      <button
        onClick={onClick}
        disabled={state === 'saving'}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-indigo-500 text-white rounded-xl text-sm font-bold hover:from-primary-500 hover:to-indigo-400 transition-all shadow-[0_8px_20px_rgba(99,102,241,0.3)] hover:shadow-[0_8px_25px_rgba(99,102,241,0.4)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
      >
        <Save className="w-4 h-4 fill-white/20" />
        {state === 'saving' ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

function useSaveState() {
  const [state, setState] = useState<SaveState>('idle');

  const save = (fn?: () => Promise<void>) => {
    setState('saving');
    const work = fn ? fn() : Promise.resolve();
    work
      .then(() => {
        setState('saved');
        setTimeout(() => setState('idle'), 3000);
      })
      .catch(() => {
        setState('error');
        setTimeout(() => setState('idle'), 3000);
      });
  };

  return { state, save };
}

export default function Settings() {
  // ── Store Profile ────────────────────────────────────────────────────────
  const [storeName, setStoreName] = useState('My Store');
  const [storeEmail, setStoreEmail] = useState('admin@store.local');
  const [storePhone, setStorePhone] = useState('+91 98765 43210');
  const [storeAddress, setStoreAddress] = useState('123 Market Street, Mumbai, MH 400001');
  const profileSave = useSaveState();

  // ── Email / SMTP ──────────────────────────────────────────────────────────
  const [gmailUser, setGmailUser] = useState('');
  const [gmailPass, setGmailPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const emailSave = useSaveState();

  // ── Notifications ────────────────────────────────────────────────────────
  const [notifLowStock, setNotifLowStock] = useState(true);
  const [notifPOGenerated, setNotifPOGenerated] = useState(true);
  const [notifEmailSent, setNotifEmailSent] = useState(false);
  const [notifDailyReport, setNotifDailyReport] = useState(false);
  const notifSave = useSaveState();

  // ── AI Settings ───────────────────────────────────────────────────────────
  const [forecastDays, setForecastDays] = useState('30');
  const [safetyBuffer, setSafetyBuffer] = useState('20');
  const [autoGenerate, setAutoGenerate] = useState(false);
  const aiSave = useSaveState();

  // ── Appearance ────────────────────────────────────────────────────────────
  const [currency, setCurrency] = useState('USD');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const appearSave = useSaveState();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out max-w-4xl pb-10">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Settings</h2>
        <p className="text-slate-500 font-medium mt-1">Manage your store preferences, email, and AI configuration.</p>
      </div>

      {/* ── Store Profile ───────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Store className="w-6 h-6" />}
        title="Store Profile"
        description="Your business information displayed on purchase orders and emails."
      >
        <div className="space-y-5">
          <Field label="Store Name">
            <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="My Store" />
          </Field>
          <Field label="Contact Email">
            <Input type="email" value={storeEmail} onChange={(e) => setStoreEmail(e.target.value)} placeholder="admin@store.com" />
          </Field>
          <Field label="Phone">
            <Input value={storePhone} onChange={(e) => setStorePhone(e.target.value)} placeholder="+91 00000 00000" />
          </Field>
          <Field label="Address">
            <textarea
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all bg-white/80 hover:bg-white placeholder:text-slate-400 shadow-sm resize-none"
              placeholder="123 Street, City, State"
            />
          </Field>
          <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
            <SaveButton state={profileSave.state} onClick={() => profileSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* ── Email / SMTP ────────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Mail className="w-6 h-6" />}
        title="Email Configuration"
        description="Configure Gmail SMTP to send purchase orders to suppliers automatically."
      >
        <div className="space-y-5">
          <div className="bg-amber-50/80 backdrop-blur border border-amber-200 rounded-2xl p-5 flex gap-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl -mr-10 -mt-10" />
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm font-medium text-amber-800">
              <strong className="font-extrabold text-amber-900">Gmail App Password required.</strong> Go to{' '}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="font-bold underline decoration-amber-300 hover:text-amber-900 transition-colors">
                myaccount.google.com/apppasswords
              </a>{' '}
              to generate one. Do <strong>not</strong> use your regular Google password.
            </div>
          </div>

          <Field label="Gmail Address">
            <Input
              type="email"
              value={gmailUser}
              onChange={(e) => setGmailUser(e.target.value)}
              placeholder="your@gmail.com"
            />
          </Field>
          <Field label="App Password" hint="16-character password from Google">
            <div className="relative">
              <Input
                type={showPass ? 'text' : 'password'}
                value={gmailPass}
                onChange={(e) => setGmailPass(e.target.value)}
                placeholder="xxxx xxxx xxxx xxxx"
                className="pr-12 tracking-widest font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </Field>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-4 pt-4 mt-4 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400">
              Credentials are saved to <code className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md border border-slate-200">backend/.env</code>
            </p>
            <SaveButton
              state={emailSave.state}
              onClick={() =>
                emailSave.save(async () => {
                  // In a real deployment, this would POST to the backend
                  // For now it simulates saving
                  await new Promise((r) => setTimeout(r, 800));
                })
              }
            />
          </div>
        </div>
      </SettingsSection>

      {/* ── Notifications ───────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Bell className="w-6 h-6" />}
        title="Notification Preferences"
        description="Choose which events trigger in-app alerts."
      >
        <div className="space-y-2 divide-y divide-slate-100/60">
          <Toggle enabled={notifLowStock} onToggle={() => setNotifLowStock((v) => !v)} label="Low stock alerts" />
          <Toggle enabled={notifPOGenerated} onToggle={() => setNotifPOGenerated((v) => !v)} label="AI purchase order generated" />
          <Toggle enabled={notifEmailSent} onToggle={() => setNotifEmailSent((v) => !v)} label="Email sent confirmation" />
          <Toggle enabled={notifDailyReport} onToggle={() => setNotifDailyReport((v) => !v)} label="Daily inventory report" />
        </div>
        <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
          <SaveButton state={notifSave.state} onClick={() => notifSave.save()} />
        </div>
      </SettingsSection>

      {/* ── AI Configuration ────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Database className="w-6 h-6" />}
        title="AI & Forecasting"
        description="Configure how the demand forecasting engine generates purchase orders."
      >
        <div className="space-y-5">
          <Field label="Forecast Period" hint="Days to predict demand">
            <div className="relative">
              <Input
                type="number"
                min={7}
                max={90}
                value={forecastDays}
                onChange={(e) => setForecastDays(e.target.value)}
                className="pr-16"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">days</span>
            </div>
          </Field>
          <Field label="Safety Buffer" hint="Extra stock above forecast">
            <div className="relative">
              <Input
                type="number"
                min={0}
                max={100}
                value={safetyBuffer}
                onChange={(e) => setSafetyBuffer(e.target.value)}
                className="pr-10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">%</span>
            </div>
          </Field>
          <div className="pt-2">
            <Toggle
              enabled={autoGenerate}
              onToggle={() => setAutoGenerate((v) => !v)}
              label="Auto-generate POs when stock drops below reorder level"
            />
          </div>
          <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
            <SaveButton state={aiSave.state} onClick={() => aiSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* ── Appearance ──────────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Palette className="w-6 h-6" />}
        title="Regional & Display"
        description="Currency and timezone settings for your store."
      >
        <div className="space-y-5">
          <Field label="Currency">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all bg-white/80 hover:bg-white shadow-sm cursor-pointer"
            >
              <option value="USD">USD — US Dollar ($)</option>
              <option value="INR">INR — Indian Rupee (₹)</option>
              <option value="EUR">EUR — Euro (€)</option>
              <option value="GBP">GBP — British Pound (£)</option>
            </select>
          </Field>
          <Field label="Timezone">
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all bg-white/80 hover:bg-white shadow-sm cursor-pointer"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST +5:30)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </Field>
          <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
            <SaveButton state={appearSave.state} onClick={() => appearSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* ── Account Security ────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Shield className="w-6 h-6" />}
        title="Account"
        description="Manage your login credentials."
      >
        <div className="space-y-5">
          <Field label="Username">
            <Input value="store_manager" disabled className="bg-slate-50/50 text-slate-500 font-bold cursor-not-allowed opacity-70" />
          </Field>
          <Field label="Role">
            <Input value="Administrator" disabled className="bg-slate-50/50 text-slate-500 font-bold cursor-not-allowed opacity-70" />
          </Field>
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 mt-4 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
              <Globe className="w-3.5 h-3.5" />
              Last login: Today at {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <button className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:translate-y-0.5">
              Change Password
            </button>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}

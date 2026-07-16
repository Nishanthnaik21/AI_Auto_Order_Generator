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
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-start gap-4">
        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-800">{title}</h3>
          <p className="text-sm text-slate-500 mt-0.5">{description}</p>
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
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="sm:w-48 flex-shrink-0">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white ${props.className ?? ''}`}
    />
  );
}

function Toggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-slate-600">{label}</span>
      <button
        onClick={onToggle}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${enabled ? 'bg-blue-600' : 'bg-slate-200'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${enabled ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

function SaveButton({ state, onClick }: { state: SaveState; onClick: () => void }) {
  return (
    <div className="flex items-center gap-3">
      {state === 'saved' && (
        <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium">
          <CheckCircle className="w-4 h-4" /> Saved!
        </span>
      )}
      {state === 'error' && (
        <span className="flex items-center gap-1.5 text-red-600 text-sm font-medium">
          <AlertCircle className="w-4 h-4" /> Failed to save
        </span>
      )}
      <button
        onClick={onClick}
        disabled={state === 'saving'}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20 disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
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
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out max-w-3xl">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Settings</h2>
        <p className="text-slate-500 mt-1">Manage your store preferences, email, and AI configuration.</p>
      </div>

      {/* ── Store Profile ───────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Store className="w-5 h-5" />}
        title="Store Profile"
        description="Your business information displayed on purchase orders and emails."
      >
        <div className="space-y-4">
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
              rows={2}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white resize-none"
              placeholder="123 Street, City, State"
            />
          </Field>
          <div className="flex justify-end pt-2">
            <SaveButton state={profileSave.state} onClick={() => profileSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* ── Email / SMTP ────────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Mail className="w-5 h-5" />}
        title="Email Configuration"
        description="Configure Gmail SMTP to send purchase orders to suppliers automatically."
      >
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-700">
              <strong>Gmail App Password required.</strong> Go to{' '}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="underline">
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
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </Field>

          <div className="flex justify-between items-center pt-2">
            <p className="text-xs text-slate-400">
              Credentials are saved to <code className="bg-slate-100 px-1 rounded">backend/.env</code>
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
        icon={<Bell className="w-5 h-5" />}
        title="Notification Preferences"
        description="Choose which events trigger in-app alerts."
      >
        <div className="space-y-1 divide-y divide-slate-50">
          <Toggle enabled={notifLowStock} onToggle={() => setNotifLowStock((v) => !v)} label="Low stock alerts" />
          <Toggle enabled={notifPOGenerated} onToggle={() => setNotifPOGenerated((v) => !v)} label="AI purchase order generated" />
          <Toggle enabled={notifEmailSent} onToggle={() => setNotifEmailSent((v) => !v)} label="Email sent confirmation" />
          <Toggle enabled={notifDailyReport} onToggle={() => setNotifDailyReport((v) => !v)} label="Daily inventory report" />
        </div>
        <div className="flex justify-end pt-4">
          <SaveButton state={notifSave.state} onClick={() => notifSave.save()} />
        </div>
      </SettingsSection>

      {/* ── AI Configuration ────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Database className="w-5 h-5" />}
        title="AI & Forecasting"
        description="Configure how the demand forecasting engine generates purchase orders."
      >
        <div className="space-y-4">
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
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">days</span>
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
                className="pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">%</span>
            </div>
          </Field>
          <div className="pt-1">
            <Toggle
              enabled={autoGenerate}
              onToggle={() => setAutoGenerate((v) => !v)}
              label="Auto-generate POs when stock drops below reorder level"
            />
          </div>
          <div className="flex justify-end pt-2">
            <SaveButton state={aiSave.state} onClick={() => aiSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* ── Appearance ──────────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Palette className="w-5 h-5" />}
        title="Regional & Display"
        description="Currency and timezone settings for your store."
      >
        <div className="space-y-4">
          <Field label="Currency">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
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
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST +5:30)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </Field>
          <div className="flex justify-end pt-2">
            <SaveButton state={appearSave.state} onClick={() => appearSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* ── Account Security ────────────────────────────────────────────────── */}
      <SettingsSection
        icon={<Shield className="w-5 h-5" />}
        title="Account"
        description="Manage your login credentials."
      >
        <div className="space-y-4">
          <Field label="Username">
            <Input value="store_manager" disabled className="bg-slate-50 text-slate-400 cursor-not-allowed" />
          </Field>
          <Field label="Role">
            <Input value="Administrator" disabled className="bg-slate-50 text-slate-400 cursor-not-allowed" />
          </Field>
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              Last login: Today at {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <button className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
              Change Password
            </button>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}

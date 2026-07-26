import { useState } from 'react';
import {
  Mail, Store, Bell, Shield, Database,
  Save, Eye, EyeOff, CheckCircle, AlertCircle,
  Globe
} from 'lucide-react';

interface SettingsSectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}

function SettingsSection({ icon, title, description, children }: SettingsSectionProps) {
  return (
    <div className="bg-white border border-[#c8d8e4]/70 rounded-2xl overflow-hidden flex flex-col shadow-md transition-all hover:border-[#2b6777]/30">
      <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-start gap-4">
        <div className="w-11 h-11 bg-[#c8d8e4]/30 border border-[#c8d8e4] rounded-xl flex items-center justify-center text-[#2b6777] flex-shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-base font-bold text-[#2b6777] tracking-tight">{title}</h3>
          <p className="text-xs font-medium text-slate-500 mt-0.5">{description}</p>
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
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">{label}</label>
        {hint && <p className="text-[11px] font-medium text-slate-400 mt-0.5">{hint}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all placeholder:text-slate-400 ${props.className ?? ''}`}
    />
  );
}

function Toggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <button
        onClick={onToggle}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${enabled ? 'bg-[#52ab98]' : 'bg-slate-200'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${enabled ? 'translate-x-5' : 'translate-x-0'}`}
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
        <span className="flex items-center gap-1.5 text-[#52ab98] text-xs font-bold animate-in fade-in duration-200">
          <CheckCircle className="w-3.5 h-3.5" /> Saved successfully
        </span>
      )}
      {state === 'error' && (
        <span className="flex items-center gap-1.5 text-rose-600 text-xs font-bold animate-in fade-in duration-200">
          <AlertCircle className="w-3.5 h-3.5" /> Save error
        </span>
      )}
      <button
        onClick={onClick}
        disabled={state === 'saving'}
        className="flex items-center gap-2 px-4 py-2 bg-[#2b6777] hover:bg-[#245866] text-white rounded-xl text-xs font-bold transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
      >
        <Save className="w-3.5 h-3.5 fill-white/20" />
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
  // Store Profile
  const [storeName, setStoreName] = useState('My Store');
  const [storeEmail, setStoreEmail] = useState('admin@store.local');
  const [storePhone, setStorePhone] = useState('+91 98765 43210');
  const [storeAddress, setStoreAddress] = useState('123 Market Street, Mumbai, MH 400001');
  const profileSave = useSaveState();

  // Email / SMTP
  const [gmailUser, setGmailUser] = useState('');
  const [gmailPass, setGmailPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const emailSave = useSaveState();

  // Notifications
  const [notifLowStock, setNotifLowStock] = useState(true);
  const [notifPOGenerated, setNotifPOGenerated] = useState(true);
  const [notifEmailSent, setNotifEmailSent] = useState(false);
  const [notifDailyReport, setNotifDailyReport] = useState(false);
  const notifSave = useSaveState();

  // AI Settings
  const [forecastDays, setForecastDays] = useState('30');
  const [safetyBuffer, setSafetyBuffer] = useState('20');
  const [autoGenerate, setAutoGenerate] = useState(false);
  const aiSave = useSaveState();

  // Appearance
  const [currency, setCurrency] = useState('INR');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const appearSave = useSaveState();

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-4xl pb-10">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-[#2b6777] tracking-tight">Settings</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Manage store profile, email server, notifications, and AI model parameters.</p>
      </div>

      {/* Store Profile */}
      <SettingsSection
        icon={<Store className="w-5 h-5" />}
        title="Store Profile"
        description="Your business contact information displayed on purchase orders and emails."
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
              rows={3}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all placeholder:text-slate-400 resize-none"
              placeholder="123 Street, City, State"
            />
          </Field>
          <div className="flex justify-end pt-3 mt-3 border-t border-slate-100">
            <SaveButton state={profileSave.state} onClick={() => profileSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* Email / SMTP */}
      <SettingsSection
        icon={<Mail className="w-5 h-5" />}
        title="Email Server Configuration"
        description="Configure Gmail SMTP to automatically dispatch purchase orders to suppliers."
      >
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex gap-3 shadow-sm">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs font-medium text-amber-800">
              <strong className="font-bold text-amber-900">Gmail App Password Required:</strong> Generate a 16-character App Password at{' '}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="font-bold underline text-[#2b6777] hover:text-[#52ab98] transition-colors">
                myaccount.google.com/apppasswords
              </a>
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
          <Field label="App Password" hint="16-character google app password">
            <div className="relative">
              <Input
                type={showPass ? 'text' : 'password'}
                value={gmailPass}
                onChange={(e) => setGmailPass(e.target.value)}
                placeholder="xxxx xxxx xxxx xxxx"
                className="pr-10 tracking-widest font-mono text-[#2b6777]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </Field>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-3 pt-3 mt-3 border-t border-slate-100">
            <p className="text-[11px] font-medium text-slate-400">
              Saved credentials point to <code className="bg-slate-100 text-[#2b6777] px-1.5 py-0.5 rounded border border-slate-200 font-mono">backend/.env</code>
            </p>
            <SaveButton
              state={emailSave.state}
              onClick={() =>
                emailSave.save(async () => {
                  await new Promise((r) => setTimeout(r, 800));
                })
              }
            />
          </div>
        </div>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection
        icon={<Bell className="w-5 h-5" />}
        title="Notification Preferences"
        description="Choose which events trigger in-app alerts."
      >
        <div className="space-y-1 divide-y divide-slate-100">
          <Toggle enabled={notifLowStock} onToggle={() => setNotifLowStock((v) => !v)} label="Low stock item alerts" />
          <Toggle enabled={notifPOGenerated} onToggle={() => setNotifPOGenerated((v) => !v)} label="AI purchase order generated" />
          <Toggle enabled={notifEmailSent} onToggle={() => setNotifEmailSent((v) => !v)} label="Email sent confirmation" />
          <Toggle enabled={notifDailyReport} onToggle={() => setNotifDailyReport((v) => !v)} label="Daily inventory report digest" />
        </div>
        <div className="flex justify-end pt-3 mt-3 border-t border-slate-100">
          <SaveButton state={notifSave.state} onClick={() => notifSave.save()} />
        </div>
      </SettingsSection>

      {/* AI Configuration */}
      <SettingsSection
        icon={<Database className="w-5 h-5" />}
        title="AI Engine & Forecasting"
        description="Configure parameters for the demand forecasting and reordering algorithm."
      >
        <div className="space-y-4">
          <Field label="Forecast Horizon" hint="Days to predict demand">
            <div className="relative">
              <Input
                type="number"
                min={7}
                max={90}
                value={forecastDays}
                onChange={(e) => setForecastDays(e.target.value)}
                className="pr-14"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">DAYS</span>
            </div>
          </Field>
          <Field label="Safety Buffer" hint="Stock safety margin above forecast">
            <div className="relative">
              <Input
                type="number"
                min={0}
                max={100}
                value={safetyBuffer}
                onChange={(e) => setSafetyBuffer(e.target.value)}
                className="pr-10"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
            </div>
          </Field>
          <div className="pt-1">
            <Toggle
              enabled={autoGenerate}
              onToggle={() => setAutoGenerate((v) => !v)}
              label="Auto-generate POs when stock drops below reorder level"
            />
          </div>
          <div className="flex justify-end pt-3 mt-3 border-t border-slate-100">
            <SaveButton state={aiSave.state} onClick={() => aiSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* Regional & Display */}
      <SettingsSection
        icon={<Globe className="w-5 h-5" />}
        title="Regional & Display"
        description="Currency formatting and store timezone settings."
      >
        <div className="space-y-4">
          <Field label="Currency">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all cursor-pointer"
            >
              <option value="INR">INR — Indian Rupee (₹)</option>
              <option value="USD">USD — US Dollar ($)</option>
              <option value="EUR">EUR — Euro (€)</option>
              <option value="GBP">GBP — British Pound (£)</option>
            </select>
          </Field>
          <Field label="Timezone">
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-[#2b6777] transition-all cursor-pointer"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST +5:30)</option>
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </Field>
          <div className="flex justify-end pt-3 mt-3 border-t border-slate-100">
            <SaveButton state={appearSave.state} onClick={() => appearSave.save()} />
          </div>
        </div>
      </SettingsSection>

      {/* Account Security */}
      <SettingsSection
        icon={<Shield className="w-5 h-5" />}
        title="Account"
        description="Current user permissions and authentication status."
      >
        <div className="space-y-4">
          <Field label="Username">
            <Input value="admin" disabled className="bg-slate-100 text-slate-500 font-mono font-bold cursor-not-allowed" />
          </Field>
          <Field label="Role">
            <Input value="Administrator (Full Access)" disabled className="bg-slate-100 text-[#2b6777] font-bold cursor-not-allowed" />
          </Field>
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 mt-3 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <Globe className="w-3.5 h-3.5 text-[#2b6777]" />
              Authenticated Session Active
            </p>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}

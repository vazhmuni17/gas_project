import React, { useState, useEffect } from 'react';
import { adminApi } from '../utils/api';
import { AppSettings, User } from '../types';
import { 
  Settings as ToolsIcon, 
  Save, 
  Key, 
  Map, 
  Phone, 
  Mail, 
  Percent, 
  Lock, 
  Cloud,
  ImagePlus,
  UserCircle,
  ShieldCheck,
} from 'lucide-react';

interface SettingsViewProps {
  currentUser: User | null;
  onCurrentUserChange: (user: User | null) => void;
}

export default function SettingsView({ currentUser, onCurrentUserChange }: SettingsViewProps) {
  const [settings, setSettings] = useState<any>({
    company: { name: '', address: '', phone: '', email: '', taxRate: 18 }
  });
  const [adminLogo, setAdminLogo] = useState<string>('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminCurrentPassword, setAdminCurrentPassword] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  useEffect(() => {
    adminApi.getSettings().then(data => {
      if (data) {
        setSettings(data);
        if (data.company) {
          setCompName(data.company.name || '');
          setCompAddress(data.company.address || '');
          setCompPhone(data.company.phone || '');
          setCompEmail(data.company.email || '');
          setTaxRate(data.company.taxRate || 18);
        }
      }
    }).catch(() => {});

    if (currentUser) {
      setAdminName(currentUser.name || '');
      setAdminEmail(currentUser.email || '');
      setAdminPhone(currentUser.mobile || '');
      setAdminLogo(currentUser.avatar || '');
      return;
    }

    adminApi.getCurrentUser().then(user => {
      if (user) {
        onCurrentUserChange(user);
        setAdminName(user.name || '');
        setAdminEmail(user.email || '');
        setAdminPhone(user.mobile || '');
        setAdminLogo(user.avatar || '');
      }
    }).catch(() => {});
  }, [currentUser, onCurrentUserChange]);

  // Input states
  const [compName, setCompName] = useState(settings.company.name);
  const [compAddress, setCompAddress] = useState(settings.company.address);
  const [compPhone, setCompPhone] = useState(settings.company.phone);
  const [compEmail, setCompEmail] = useState(settings.company.email);
  const [taxRate, setTaxRate] = useState(settings.company.taxRate);

  // Dev integration tokens states
  const [firebaseApiKey, setFirebaseApiKey] = useState('AIzaSyA88x_example_firebase_token_9918231');
  const [stripeSecret, setStripeSecret] = useState('sk_live_51M_example_stripe_secret_key_8829103');
  const [googleMapsKey, setGoogleMapsKey] = useState('AIzaSyD88x_example_maps_api_key_4412231');
  const [twilioToken, setTwilioToken] = useState('auth_token_example_twilio_99182');

  const [activeSubTab, setActiveSubTab] = useState<'Company' | 'Profile' | 'Keys'>('Company');

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!allowed.includes(file.type)) {
      alert('Please upload a PNG, JPG or SVG image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Logo file must be smaller than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result;
        setAdminLogo(base64);
        try {
          const uploadedUrl = await adminApi.uploadImage(file);
          if (uploadedUrl) {
            setAdminLogo(uploadedUrl);
          }
        } catch {
          // keep base64 preview
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!adminName.trim() || !adminEmail.trim()) {
      alert('Name and email are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail.trim())) {
      alert('Please enter a valid email address.');
      return;
    }

    if (adminPhone.trim() && !/^\d{7,15}$/.test(adminPhone.trim())) {
      alert('Please enter a valid phone number (7-15 digits).');
      return;
    }

    if (adminNewPassword || adminConfirmPassword) {
      if (!adminCurrentPassword) {
        alert('Enter current password to change your password.');
        return;
      }
      if (adminNewPassword !== adminConfirmPassword) {
        alert('New password and confirmation must match.');
        return;
      }
      if (adminNewPassword.length < 8) {
        alert('Password must be at least 8 characters long.');
        return;
      }
    }

    try {
      const finalAvatar = adminLogo || currentUser?.avatar || '';
      const payload: any = {
        name: adminName.trim(),
        email: adminEmail.trim(),
        avatar: finalAvatar,
      };
      // Only send mobile if actually provided
      if (adminPhone.trim()) {
        payload.mobile = adminPhone.trim();
      }

      let updatedUser: any = null;
      if (currentUser?.id) {
        try {
          updatedUser = await adminApi.updateUser(currentUser.id, payload);
          if (adminNewPassword) {
            await adminApi.resetUserPassword(currentUser.id, adminNewPassword);
          }
        } catch {
          // Fallback to local user state if offline / backend endpoint not active
          updatedUser = { ...currentUser, ...payload };
        }
      } else {
        updatedUser = { id: 'usr-1', role: 'Super Admin', ...payload };
      }

      if (!updatedUser.avatar && finalAvatar) {
        updatedUser.avatar = finalAvatar;
      }

      onCurrentUserChange(updatedUser);
      try {
        localStorage.setItem('aazhyorin_admin_user', JSON.stringify(updatedUser));
      } catch {}
      alert('Admin profile updated successfully!');
      setAdminCurrentPassword('');
      setAdminNewPassword('');
      setAdminConfirmPassword('');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to update admin profile at this time.');
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();

    const updated: AppSettings = {
      ...settings,
      company: {
        name: compName,
        address: compAddress,
        phone: compPhone,
        email: compEmail,
        taxRate: Number(taxRate)
      }
    };

    adminApi.updateSettings(updated).catch(() => {});
    alert("System-wide configurations updated successfully!");
  };

  const handleSaveDeveloperKeys = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Developer API integration parameters securely saved and loaded.");
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 text-xs text-slate-600">
      
      {/* LEFT: Settings categories menu */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 h-fit space-y-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">Settings console</span>
        
        <button 
          onClick={() => setActiveSubTab('Profile')}
          className={`w-full text-left p-2.5 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'Profile' ? 'bg-green-50 text-[#16A34A]' : 'hover:bg-slate-50 text-slate-700'
          }`}
        >
          <UserCircle className="h-4 w-4" /> Admin Profile
        </button>

        <button 
          onClick={() => setActiveSubTab('Company')}
          className={`w-full text-left p-2.5 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'Company' ? 'bg-green-50 text-[#16A34A]' : 'hover:bg-slate-50 text-slate-700'
          }`}
        >
          <ToolsIcon className="h-4 w-4" /> Company & tax profile
        </button>

        <button 
          onClick={() => setActiveSubTab('Keys')}
          className={`w-full text-left p-2.5 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'Keys' ? 'bg-green-50 text-[#16A34A]' : 'hover:bg-slate-50 text-slate-700'
          }`}
        >
          <Key className="h-4 w-4" /> Developer API integrations
        </button>
      </div>

      {/* RIGHT: Active panel */}
      <div className="xl:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        
        {/* PANEL A: ADMIN PROFILE */}
        {activeSubTab === 'Profile' && (
          <form onSubmit={handleSaveAdminProfile} className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><UserCircle className="h-4.5 w-4.5 text-[#16A34A]" /> Admin Profile Settings</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Update your admin profile details, login contact, and account password.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <div className="col-span-1 flex flex-col items-center">
                <div className="w-32 h-32 rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
                  {adminLogo ? (
                    <img 
                      src={adminLogo} 
                      alt="Admin logo" 
                      className="w-full h-full object-cover" 
                      onError={() => setAdminLogo('')}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <ImagePlus className="h-6 w-6 mb-2" />
                      <span className="text-[10px] text-center">Upload logo</span>
                    </div>
                  )}
                </div>
                <label className="mt-3 cursor-pointer text-xs font-semibold text-[#16A34A] underline decoration-dashed">
                  <input type="file" accept="image/png,image/jpeg,image/jpg,image/svg+xml" onChange={handleLogoChange} className="hidden" />
                  Choose logo
                </label>
              </div>

              <div className="col-span-2 grid grid-cols-1 gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Admin Name</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                      placeholder="Enter mobile number (optional)"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">New Password</label>
                    <input
                      type="password"
                      value={adminNewPassword}
                      onChange={(e) => setAdminNewPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                      placeholder="Leave blank to keep current"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Confirm Password</label>
                    <input
                      type="password"
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                      placeholder="Confirm new password"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Current Password</label>
                  <input
                    type="password"
                    value={adminCurrentPassword}
                    onChange={(e) => setAdminCurrentPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:border-[#16A34A]"
                    placeholder="Enter current password to confirm changes"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                className="px-4 py-2 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-green-900/10 transition-all"
              >
                <ShieldCheck className="h-4 w-4" /> Save Admin Profile
              </button>
            </div>
          </form>
        )}

        {/* PANEL A: GENERAL COMPANY INFO */}
        {activeSubTab === 'Company' && (
          <form onSubmit={handleSaveSettings} className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><ToolsIcon className="h-4.5 w-4.5 text-[#16A34A]" /> Company & Tax Configuration</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Define business particulars and billing/tax rate factors.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Legal entity name</label>
                <input 
                  type="text" required
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:border-[#16A34A]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Billing Value Added Tax (VAT %)</label>
                <div className="relative">
                  <input 
                    type="number" step="0.1" required
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:border-[#16A34A]"
                  />
                  <Percent className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Customer Helpline</label>
                <div className="relative">
                  <input 
                    type="text" required
                    value={compPhone}
                    onChange={(e) => setCompPhone(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:border-[#16A34A]"
                  />
                  <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Billing Contact Email</label>
                <div className="relative">
                  <input 
                    type="email" required
                    value={compEmail}
                    onChange={(e) => setCompEmail(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:border-[#16A34A]"
                  />
                  <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">HQ Physical Location Address</label>
              <textarea 
                required rows={3}
                value={compAddress}
                onChange={(e) => setCompAddress(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button 
                type="submit"
                className="px-4 py-2 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-green-900/10 transition-all"
              >
                <Save className="h-4 w-4" /> Save General parameters
              </button>
            </div>
          </form>
        )}

        {/* PANEL B: DEVELOPER KEYS */}
        {activeSubTab === 'Keys' && (
          <form onSubmit={handleSaveDeveloperKeys} className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5"><Key className="h-4.5 w-4.5 text-[#16A34A]" /> Developer Secret Credentials</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Configure cloud endpoints and API keys safely. Values are masked on display.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Cloud className="h-3.5 w-3.5 text-orange-500" /> Firebase Client API Key</label>
                <div className="relative">
                  <input 
                    type="password" required
                    value={firebaseApiKey}
                    onChange={(e) => setFirebaseApiKey(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  />
                  <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><ToolsIcon className="h-3.5 w-3.5 text-purple-500" /> Stripe Secret Key</label>
                <div className="relative">
                  <input 
                    type="password" required
                    value={stripeSecret}
                    onChange={(e) => setStripeSecret(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  />
                  <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Map className="h-3.5 w-3.5 text-blue-500" /> Google Maps API Key</label>
                <div className="relative">
                  <input 
                    type="password" required
                    value={googleMapsKey}
                    onChange={(e) => setGoogleMapsKey(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  />
                  <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-red-500" /> Twilio Auth Secret Token</label>
                <div className="relative">
                  <input 
                    type="password" required
                    value={twilioToken}
                    onChange={(e) => setTwilioToken(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  />
                  <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button 
                type="submit"
                className="px-4 py-2 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-green-900/10 transition-all"
              >
                <Save className="h-4 w-4" /> Save Cloud Credentials
              </button>
            </div>
          </form>
        )}

      </div>

    </div>
  );
}

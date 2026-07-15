import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Phone, CheckCircle2, UserCircle2, Briefcase, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { useCreateProfile, getProfileByPhone } from '@workspace/api-client-react';

const OTP_RESEND_SECONDS = 30;

export default function Onboarding() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const { setProfileId } = useStore();
  const createProfile = useCreateProfile();
  
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(OTP_RESEND_SECONDS);

  // Demo-only OTP: no real SMS provider is connected, so no code is ever
  // actually sent. This countdown just mirrors the real-world UX of a resend
  // cooldown; any 6-digit code is accepted regardless of the timer.
  useEffect(() => {
    if (step !== 2) return;
    setResendCountdown(OTP_RESEND_SECONDS);
    const interval = setInterval(() => {
      setResendCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);
  
  // Profile form state
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    income: '',
    caste: 'general',
    state: '',
    gender: 'male',
    occupation: '',
    disabled: false
  });

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 10) {
      setStep(2);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    // Idempotency: a phone number that already has a profile is a returning
    // citizen -- skip the profile form entirely and drop them straight back
    // into their dashboard with their existing history intact, instead of
    // making them re-enter details and overwrite what's on file.
    setLookingUp(true);
    try {
      const existing = await getProfileByPhone(phone);
      setProfileId(existing.id);
      setLocation(`/dashboard/${existing.id}`);
    } catch {
      // No profile for this number yet -- proceed to collect details.
      setStep(3);
    } finally {
      setLookingUp(false);
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createProfile.mutate({
      data: {
        phone,
        fullName: formData.fullName,
        age: parseInt(formData.age, 10),
        income: parseInt(formData.income, 10),
        caste: formData.caste,
        state: formData.state,
        gender: formData.gender,
        occupation: formData.occupation,
        disabled: formData.disabled
      }
    }, {
      onSuccess: (data) => {
        setProfileId(data.id);
        setLocation(`/dashboard/${data.id}`);
      }
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="max-w-xl mx-auto w-full min-h-[calc(100vh-12rem)] flex flex-col justify-center animate-slide-up">
      <div className="mb-8 text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-primary tracking-tight">
          {t('app_name')}
        </h1>
        <p className="text-xl text-muted-foreground font-medium max-w-md mx-auto">
          {t('tagline')}
        </p>
      </div>

      <Card className="border-2 shadow-xl bg-card/50 backdrop-blur-sm overflow-hidden">
        {step === 1 && (
          <form onSubmit={handlePhoneSubmit}>
            <CardHeader className="space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">{t('welcome')}</CardTitle>
              <CardDescription className="text-base">{t('onboarding_subtitle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">{t('phone_number')}</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-muted-foreground font-medium">+91</span>
                    <Input 
                      id="phone" 
                      type="tel" 
                      className="pl-12 h-12 text-lg" 
                      placeholder={t('phone_placeholder')}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      required
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full h-12 text-lg group" disabled={phone.length < 10}>
                {t('continue')}
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardFooter>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleOtpSubmit} className="animate-slide-up">
            <CardHeader className="space-y-3">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">{t('verify_otp')}</CardTitle>
              <CardDescription className="text-base">
                {t('otp_sent')} <span className="font-semibold text-foreground">+91 {phone}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Input 
                    id="otp" 
                    type="text" 
                    className="h-14 text-center text-3xl font-display tracking-[0.5em]" 
                    placeholder={t('otp_placeholder')}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-center text-muted-foreground">For demo purposes, any 6-digit code will work.</p>
                <div className="text-center text-sm">
                  {resendCountdown > 0 ? (
                    <span className="text-muted-foreground">
                      {t('resend_otp_in')} <span className="font-semibold text-foreground">0:{resendCountdown.toString().padStart(2, '0')}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setResendCountdown(OTP_RESEND_SECONDS)}
                      className="text-primary font-medium hover:underline"
                    >
                      {t('resend_otp')}
                    </button>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-3">
              <Button type="submit" className="w-full h-12 text-lg group" disabled={otp.length < 6 || lookingUp}>
                {lookingUp ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {t('checking_number')}
                  </>
                ) : (
                  t('verify_proceed')
                )}
              </Button>
              <button 
                type="button" 
                onClick={() => setStep(1)} 
                disabled={lookingUp}
                className="text-sm text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
              >
                Change mobile number
              </button>
            </CardFooter>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleProfileSubmit} className="animate-slide-up">
            <CardHeader className="space-y-3 border-b pb-6 bg-muted/30">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <CardTitle className="text-2xl">{t('citizen_details')}</CardTitle>
                  <CardDescription className="text-base mt-1">{t('details_subtitle')}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="fullName" className="text-sm font-semibold">{t('full_name')}</Label>
                  <Input id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} required className="h-12 bg-background" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="age" className="text-sm font-semibold">{t('age')}</Label>
                  <Input id="age" name="age" type="number" value={formData.age} onChange={handleChange} required className="h-12 bg-background" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender" className="text-sm font-semibold">{t('gender')}</Label>
                  <select 
                    id="gender" name="gender" 
                    value={formData.gender} 
                    onChange={handleChange}
                    className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="male">{t('male')}</option>
                    <option value="female">{t('female')}</option>
                    <option value="other">{t('other')}</option>
                  </select>
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="income" className="text-sm font-semibold">{t('monthly_income')}</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-muted-foreground font-medium">₹</span>
                    <Input id="income" name="income" type="number" className="pl-8 h-12 bg-background" value={formData.income} onChange={handleChange} required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state" className="text-sm font-semibold">{t('state')}</Label>
                  <select 
                    id="state" name="state" 
                    value={formData.state} 
                    onChange={handleChange} required
                    className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Select State</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Rajasthan">Rajasthan</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="caste" className="text-sm font-semibold">{t('caste_category')}</Label>
                  <select 
                    id="caste" name="caste" 
                    value={formData.caste} 
                    onChange={handleChange}
                    className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="general">{t('general')}</option>
                    <option value="obc">{t('obc')}</option>
                    <option value="sc">{t('sc')}</option>
                    <option value="st">{t('st')}</option>
                  </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="occupation" className="text-sm font-semibold">{t('occupation')}</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-muted-foreground" />
                    <Input id="occupation" name="occupation" className="pl-10 h-12 bg-background" value={formData.occupation} onChange={handleChange} required placeholder="e.g. Farmer, Student, Weaver..." />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2 pt-2">
                  <label className="flex items-center gap-3 p-4 border rounded-xl bg-background hover:bg-muted/50 cursor-pointer transition-colors">
                    <input 
                      type="checkbox" 
                      name="disabled" 
                      checked={formData.disabled} 
                      onChange={handleChange}
                      className="w-5 h-5 rounded border-input text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium select-none">{t('disabled')}</span>
                  </label>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2 pb-8 bg-muted/10 border-t mt-6">
              <Button type="submit" className="w-full h-14 text-lg" disabled={createProfile.isPending}>
                {createProfile.isPending ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  t('submit_profile')
                )}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';

export function Login() {
  const { login, toast } = useSmartPark();
  const navigate = useNavigate();

  const [email, setEmail] = useState('kiran@smartpark.in');
  const [password, setPassword] = useState('Password@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    const res = login(email, password, rememberMe);
    if (!res.ok || !res.user) {
      setError(res.error ?? 'Sign in failed.');
      return;
    }
    toast({
      title: `Welcome back, ${res.user.name.split(' ')[0]}!`,
      description: 'Signed in to SmartPark (demo prototype).',
      variant: 'success',
    });
    navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo size="lg" />
          </Link>
        </div>

        <Card className="p-7 shadow-sm">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#142D4E]">Driver Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              Access your parking slots, bookings, and QR passes
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="login-email"
                  type="email"
                  className="pl-9"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link to="/forgot-password" className="text-xs font-medium text-[#2563EB] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="pl-9 pr-10"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              Remember me on this device
            </label>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs text-slate-600">
            <p className="font-semibold text-[#142D4E]">Demo Prototype Accounts</p>
            <p className="mt-1">Driver: <code className="font-mono">kiran@smartpark.in</code> / <code className="font-mono">Password@123</code></p>
            <p className="mt-0.5">Admin: <code className="font-mono">admin@smartpark.in</code> / <code className="font-mono">Admin@123</code></p>
          </div>

          <div className="mt-5 flex flex-col items-center gap-2 text-sm text-slate-500">
            <p>
              New to SmartPark?{' '}
              <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
                Create an account
              </Link>
            </p>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#142D4E]"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Sign in as Administrator
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

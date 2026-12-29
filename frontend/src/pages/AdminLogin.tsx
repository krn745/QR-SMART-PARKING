import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useSmartPark } from '@/hooks/useSmartPark';

export function AdminLogin() {
  const { login, toast } = useSmartPark();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@smartpark.in');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(email, password, true, 'admin');
    if (!res.ok) {
      setError(res.error ?? 'Admin authentication failed.');
      return;
    }
    toast({
      title: 'Admin session active',
      description: 'Welcome to the SmartPark Management Console.',
      variant: 'success',
    });
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-[#142D4E] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo variant="light" size="lg" />
          </Link>
        </div>

        <Card className="p-7 shadow-xl border-0">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#142D4E]/10 text-[#142D4E]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-[#142D4E]">Admin Portal Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage parking bays, scan QR passes, and review analytics
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Administrator Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="admin-email"
                  type="email"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="pl-9 pr-10"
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

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" variant="secondary" className="w-full" size="lg">
              Sign In to Admin Console
            </Button>
          </form>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 text-center">
            Demo Admin: <code className="font-mono font-semibold">admin@smartpark.in</code> /{' '}
            <code className="font-mono font-semibold">Admin@123</code>
          </div>

          <p className="mt-5 text-center text-xs text-slate-500">
            Not an administrator?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Go to Driver Login
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

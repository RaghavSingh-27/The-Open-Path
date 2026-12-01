import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { USE_MOCKS } from '../api/config';
import { loginSchema } from '../utils/validators';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const fromPath = location.state?.from?.pathname || '/map';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const signedInUser = await login(values);
      toast.success(`Welcome back, ${signedInUser.name}!`);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Unable to sign in. Please check your credentials.');
    }
  };

  const fillDemoUser = (email, password) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    setServerError('');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">Sign in to PathAble</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your saved mobility profile, barrier reports, and community voting.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@mnnit.ac.in"
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                className="pr-12"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-[30px] flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              leftIcon={LogIn}
              className="w-full"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          {USE_MOCKS && (
            <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-slate-700">
              <p className="font-semibold text-navy-900">Development Mock Accounts</p>
              <p className="mt-0.5 text-slate-600">
                Available only in mock mode to test user &amp; admin flows:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoUser('student@mnnit.ac.in', 'password123')}
                  className="min-h-[36px] rounded-lg border border-sky-300 bg-white px-3 py-1 font-semibold text-navy-900 hover:bg-sky-100 cursor-pointer"
                >
                  Fill Student User
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoUser('admin@mnnit.ac.in', 'admin123')}
                  className="min-h-[36px] rounded-lg border border-sky-300 bg-white px-3 py-1 font-semibold text-navy-900 hover:bg-sky-100 cursor-pointer"
                >
                  Fill Admin User
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            New to PathAble?{' '}
            <Link to="/register" className="font-semibold text-navy-800 hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          <Link to="/map" className="hover:underline">
            Continue exploring as guest &rarr;
          </Link>
        </p>
      </div>
    </div>
  );
}

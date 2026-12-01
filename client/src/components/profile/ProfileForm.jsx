import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { profileSchema } from '../../utils/validators';
import { DEFAULT_ACCESSIBILITY_PROFILE } from '../../utils/formatters';
import { Button } from '../common/Button';

export function ProfileForm({ initialProfile, onSubmit, isSaving = false }) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      ...DEFAULT_ACCESSIBILITY_PROFILE,
      ...(initialProfile || {}),
    },
  });

  useEffect(() => {
    if (initialProfile) {
      reset({
        ...DEFAULT_ACCESSIBILITY_PROFILE,
        ...initialProfile,
      });
    }
  }, [initialProfile, reset]);

  const maxSlopeValue = watch('maxSlopePercent');

  const toggleItems = [
    {
      name: 'wheelchair',
      title: 'Wheelchair preference',
      desc: 'Prioritize wide, smooth, step-free pathways suitable for wheelchair navigation.',
    },
    {
      name: 'avoidStairs',
      title: 'Avoid stairs',
      desc: 'Exclude pathways containing steps or staircases from route recommendations.',
    },
    {
      name: 'requireRamps',
      title: 'Require ramps',
      desc: 'Require ramps or lifts wherever elevation changes occur.',
    },
    {
      name: 'avoidSteep',
      title: 'Avoid steep slopes',
      desc: 'Avoid uphill segments exceeding your maximum comfortable gradient.',
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-3">
        {toggleItems.map((item) => (
          <label
            key={item.name}
            className="flex min-h-[52px] cursor-pointer items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50"
          >
            <input
              type="checkbox"
              {...register(item.name)}
              className="mt-1 h-5 w-5 rounded border-slate-300 text-navy-900 accent-navy-900 cursor-pointer"
            />
            <div>
              <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
              <span className="block text-xs text-slate-600">{item.desc}</span>
            </div>
          </label>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between">
          <label htmlFor="profile-max-slope" className="text-sm font-semibold text-slate-900">
            Maximum slope percentage
          </label>
          <span className="rounded-md bg-navy-900 px-2.5 py-0.5 text-xs font-bold text-white">
            {maxSlopeValue}%
          </span>
        </div>
        <input
          id="profile-max-slope"
          type="range"
          min={1}
          max={15}
          step={0.5}
          {...register('maxSlopePercent')}
          className="mt-3 h-2 w-full cursor-pointer accent-teal-700"
        />
        <div className="mt-1.5 flex justify-between text-xs text-slate-500">
          <span>1% (Gentle)</span>
          <span>5% (Standard 1:20)</span>
          <span>8.3% (Ramp 1:12)</span>
          <span>15%</span>
        </div>
        {errors.maxSlopePercent && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600">
            {errors.maxSlopePercent.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSaving}
          disabled={!isDirty && !isSaving}
          leftIcon={Save}
        >
          {isSaving ? 'Saving preferences...' : 'Save Accessibility Preferences'}
        </Button>
      </div>
    </form>
  );
}

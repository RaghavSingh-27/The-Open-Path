import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, LocateFixed, Send, Trash2 } from 'lucide-react';
import { REPORT_CATEGORIES } from '../../utils/formatters';
import { reportSchema, validatePhotoFile } from '../../utils/validators';
import { DEMO_CAMPUS_CENTER } from '../../utils/coordinates';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

export function ReportForm({
  places = [],
  pathways = [],
  selectedLatLng = null,
  initialPathwayId = '',
  onUseCurrentLocation,
  isLocating = false,
  onCoordinatesChange,
  onSubmitForm,
  isSubmitting = false,
}) {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoError, setPhotoError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      category: 'broken_ramp',
      description: '',
      pathwayId: initialPathwayId || '',
      placeId: '',
      latitude: selectedLatLng?.[0] ?? DEMO_CAMPUS_CENTER[0],
      longitude: selectedLatLng?.[1] ?? DEMO_CAMPUS_CENTER[1],
    },
  });

  const descriptionValue = watch('description') || '';

  useEffect(() => {
    if (Array.isArray(selectedLatLng) && selectedLatLng.length === 2) {
      setValue('latitude', Number(selectedLatLng[0].toFixed(6)), { shouldValidate: true });
      setValue('longitude', Number(selectedLatLng[1].toFixed(6)), { shouldValidate: true });
    }
  }, [selectedLatLng, setValue]);

  useEffect(() => {
    if (initialPathwayId) {
      setValue('pathwayId', initialPathwayId);
    }
  }, [initialPathwayId, setValue]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validatePhotoFile(file);
    if (!validation.valid) {
      setPhotoError(validation.error);
      setPhotoFile(null);
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl('');
      return;
    }

    setPhotoError('');
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(null);
    setPhotoPreviewUrl('');
    setPhotoError('');
  };

  const handlePathwaySelect = (event) => {
    const pathwayId = event.target.value;
    setValue('pathwayId', pathwayId);
    const chosen = pathways.find((p) => p._id === pathwayId);
    const firstCoord = chosen?.geometry?.coordinates?.[0];
    if (Array.isArray(firstCoord) && firstCoord.length === 2 && onCoordinatesChange) {
      onCoordinatesChange([firstCoord[1], firstCoord[0]]);
    }
  };

  const submitHandler = (values) => {
    if (photoError) return;

    const formData = new FormData();
    formData.append('category', values.category);
    formData.append('description', values.description.trim());
    if (values.pathwayId) formData.append('pathwayId', values.pathwayId);
    if (values.placeId) formData.append('placeId', values.placeId);
    formData.append('latitude', String(values.latitude));
    formData.append('longitude', String(values.longitude));
    if (photoFile) {
      formData.append('photo', photoFile);
    }

    onSubmitForm(formData);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} noValidate className="space-y-5">
      <Select
        label="Barrier category"
        required
        options={REPORT_CATEGORIES}
        error={errors.category?.message}
        {...register('category')}
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="report-description" className="block text-sm font-medium text-slate-800">
            Description <span className="text-red-600">*</span>
          </label>
          <span className="text-xs text-slate-500">{descriptionValue.length}/1000</span>
        </div>
        <textarea
          id="report-description"
          rows={4}
          placeholder="Describe the barrier, exact landmark, and how it affects wheelchair or mobility access..."
          aria-invalid={errors.description ? 'true' : undefined}
          className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${
            errors.description ? 'border-red-500' : 'border-slate-300 focus:border-navy-700'
          }`}
          {...register('description')}
        />
        {errors.description && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Affected pathway (optional)"
          placeholder="Select pathway..."
          options={pathways.map((p) => ({ value: p._id, label: p.name }))}
          value={watch('pathwayId') || ''}
          onChange={handlePathwaySelect}
        />

        <Select
          label="Nearest campus place (optional)"
          placeholder="Select place..."
          options={places
            .filter((p) => p.isSearchable !== false)
            .map((p) => ({ value: p._id, label: p.name }))}
          {...register('placeId')}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-navy-900">Report Location</p>
            <p className="text-xs text-slate-600">
              Click anywhere on the map or use your GPS coordinates.
            </p>
          </div>
          {onUseCurrentLocation && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isLocating}
              leftIcon={LocateFixed}
              onClick={onUseCurrentLocation}
            >
              Use my location
            </Button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Latitude"
            type="number"
            step="any"
            required
            error={errors.latitude?.message}
            {...register('latitude')}
          />
          <Input
            label="Longitude"
            type="number"
            step="any"
            required
            error={errors.longitude?.message}
            {...register('longitude')}
          />
        </div>
      </div>

      {/* Optional Photo Upload */}
      <div className="space-y-2">
        <label htmlFor="report-photo" className="block text-sm font-medium text-slate-800">
          Optional photograph (JPEG, PNG, or WebP, max 5 MB)
        </label>

        {!photoPreviewUrl ? (
          <label
            htmlFor="report-photo"
            className="flex min-h-[110px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center hover:border-navy-700 hover:bg-navy-50/30 transition-colors"
          >
            <Camera className="h-6 w-6 text-navy-700" aria-hidden="true" />
            <span className="text-sm font-medium text-slate-700">
              Click to attach a photo of the barrier
            </span>
            <span className="text-xs text-slate-500">Helps community &amp; admins verify faster</span>
            <input
              id="report-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
            <img
              src={photoPreviewUrl}
              alt="Selected barrier preview"
              className="h-48 w-full rounded-lg object-cover"
            />
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="truncate text-xs text-slate-600">{photoFile?.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={Trash2}
                onClick={removePhoto}
                className="text-red-700 hover:bg-red-50"
              >
                Remove
              </Button>
            </div>
          </div>
        )}

        {photoError && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {photoError}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs text-navy-900">
        New reports start as <strong>Pending Review</strong> and never automatically block a route
        until verified by community confirmations or an administrator.
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isSubmitting}
        leftIcon={Send}
        className="w-full"
      >
        {isSubmitting ? 'Submitting Report...' : 'Submit Accessibility Report'}
      </Button>
    </form>
  );
}

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { placeFormSchema } from '../../utils/validators';
import { PLACE_TYPE_LABELS } from '../../utils/formatters';
import { DEMO_CAMPUS_CENTER, toLeafletLatLng } from '../../utils/coordinates';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Modal } from '../common/Modal';

export function PlaceManagement({
  places = [],
  onCreatePlace,
  onUpdatePlace,
  onDeletePlace,
  isSaving = false,
}) {
  const [modalMode, setModalMode] = useState(null); // null | 'create' | placeObj
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(placeFormSchema),
    defaultValues: {
      name: '',
      code: '',
      type: 'building',
      latitude: DEMO_CAMPUS_CENTER[0],
      longitude: DEMO_CAMPUS_CENTER[1],
      isSearchable: true,
      stepFreeEntrance: true,
      hasLift: false,
      accessibleToilet: false,
      notes: '',
    },
  });

  const openCreate = () => {
    reset({
      name: '',
      code: '',
      type: 'building',
      latitude: DEMO_CAMPUS_CENTER[0],
      longitude: DEMO_CAMPUS_CENTER[1],
      isSearchable: true,
      stepFreeEntrance: true,
      hasLift: false,
      accessibleToilet: false,
      notes: '',
    });
    setModalMode('create');
  };

  const openEdit = (place) => {
    const latLng = toLeafletLatLng(place.location?.coordinates) || DEMO_CAMPUS_CENTER;
    const acc = place.accessibility || {};
    reset({
      name: place.name || '',
      code: place.code || '',
      type: place.type || 'building',
      latitude: latLng[0],
      longitude: latLng[1],
      isSearchable: place.isSearchable !== false,
      stepFreeEntrance: Boolean(acc.stepFreeEntrance),
      hasLift: Boolean(acc.hasLift),
      accessibleToilet: Boolean(acc.accessibleToilet),
      notes: acc.notes || '',
    });
    setModalMode(place);
  };

  const submitForm = async (values) => {
    if (modalMode === 'create') {
      await onCreatePlace(values);
    } else if (modalMode?._id) {
      await onUpdatePlace({ id: modalMode._id, payload: values });
    }
    setModalMode(null);
  };

  return (
    <section aria-label="Campus place management" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Campus Places ({places.length})</h2>
          <p className="text-xs text-slate-600">
            Manage campus buildings, entrances, lifts, gates, and graph junctions.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
          Add Place
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Place Name</th>
              <th className="px-4 py-3.5">Code &amp; Type</th>
              <th className="px-4 py-3.5">Accessibility</th>
              <th className="px-4 py-3.5">Searchable</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {places.map((place) => {
              const acc = place.accessibility || {};
              return (
                <tr key={place._id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-navy-900">{place.name}</p>
                    {acc.notes && <p className="text-xs text-slate-500">{acc.notes}</p>}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded bg-navy-50 px-2 py-0.5 text-xs font-semibold text-navy-800">
                      {place.code}
                    </span>
                    <span className="ml-2 text-xs text-slate-600">
                      {PLACE_TYPE_LABELS[place.type] || place.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">
                    {[
                      acc.stepFreeEntrance ? 'Step-free' : null,
                      acc.hasLift ? 'Lift' : null,
                      acc.accessibleToilet ? 'Toilet' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'No metadata'}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                    {place.isSearchable !== false ? (
                      <span className="font-semibold text-emerald-700">Yes</span>
                    ) : (
                      <span className="text-slate-500">Junction only</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={Pencil}
                        onClick={() => openEdit(place)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={Trash2}
                        onClick={() => setDeleteTarget(place)}
                        className="text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Place Modal */}
      <Modal
        isOpen={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Add Campus Place' : 'Edit Campus Place'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Place name"
                required
                error={errors.name?.message}
                {...register('name')}
              />
            </div>
            <Input
              label="Code"
              required
              error={errors.code?.message}
              {...register('code')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Place type"
              required
              options={Object.entries(PLACE_TYPE_LABELS).map(([value, label]) => ({
                value,
                label,
              }))}
              error={errors.type?.message}
              {...register('type')}
            />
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

          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { key: 'isSearchable', label: 'Show in route search' },
              { key: 'stepFreeEntrance', label: 'Step-free entrance' },
              { key: 'hasLift', label: 'Lift / elevator available' },
              { key: 'accessibleToilet', label: 'Accessible toilet' },
            ].map((flag) => (
              <label
                key={flag.key}
                className="flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-800 cursor-pointer"
              >
                <input
                  type="checkbox"
                  {...register(flag.key)}
                  className="h-4 w-4 accent-navy-900"
                />
                <span>{flag.label}</span>
              </label>
            ))}
          </div>

          <Input
            label="Accessibility notes (optional)"
            error={errors.notes?.message}
            {...register('notes')}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {modalMode === 'create' ? 'Create Place' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Campus Place"
      >
        <p className="text-sm text-slate-700">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={isSaving}
            onClick={async () => {
              await onDeletePlace(deleteTarget._id);
              setDeleteTarget(null);
            }}
          >
            Delete Place
          </Button>
        </div>
      </Modal>
    </section>
  );
}

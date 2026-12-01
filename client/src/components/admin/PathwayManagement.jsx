import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { pathwayFormSchema } from '../../utils/validators';
import { formatDistance } from '../../utils/formatters';
import { PathwayStatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Modal } from '../common/Modal';

export function PathwayManagement({
  pathways = [],
  places = [],
  onCreatePathway,
  onUpdatePathway,
  onDeletePathway,
  isSaving = false,
}) {
  const [modalMode, setModalMode] = useState(null); // null | 'create' | pathwayObj
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(pathwayFormSchema),
    defaultValues: {
      name: '',
      from: '',
      to: '',
      lengthM: 100,
      slopePercent: 3,
      widthM: 2,
      hasStairs: false,
      hasRamp: true,
      hasLift: false,
      bidirectional: true,
      surface: 'paved_concrete',
      status: 'open',
    },
  });

  const openCreate = () => {
    reset({
      name: '',
      from: places[0]?._id || '',
      to: places[1]?._id || '',
      lengthM: 100,
      slopePercent: 3,
      widthM: 2,
      hasStairs: false,
      hasRamp: true,
      hasLift: false,
      bidirectional: true,
      surface: 'paved_concrete',
      status: 'open',
    });
    setModalMode('create');
  };

  const openEdit = (pathway) => {
    reset({
      name: pathway.name || '',
      from: pathway.from || '',
      to: pathway.to || '',
      lengthM: pathway.lengthM ?? 100,
      slopePercent: pathway.slopePercent ?? 0,
      widthM: pathway.widthM ?? 1.5,
      hasStairs: Boolean(pathway.hasStairs),
      hasRamp: Boolean(pathway.hasRamp),
      hasLift: Boolean(pathway.hasLift),
      bidirectional: pathway.bidirectional !== false,
      surface: pathway.surface || 'paved_concrete',
      status: pathway.status || 'open',
    });
    setModalMode(pathway);
  };

  const submitForm = async (values) => {
    if (modalMode === 'create') {
      await onCreatePathway(values);
    } else if (modalMode?._id) {
      await onUpdatePathway({ id: modalMode._id, payload: values });
    }
    setModalMode(null);
  };

  const placeOptions = places.map((p) => ({ value: p._id, label: `${p.name} (${p.code})` }));

  return (
    <section aria-label="Pathway management" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Campus Pathways ({pathways.length})</h2>
          <p className="text-xs text-slate-600">
            Manage campus graph edges, gradients, stairs/ramp attributes, and operational status.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
          Add Pathway
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Pathway</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Length / Width</th>
              <th className="px-4 py-3.5">Slope &amp; Features</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pathways.map((pathway) => (
              <tr key={pathway._id} className="hover:bg-slate-50/80">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-navy-900">{pathway.name}</p>
                  <p className="text-xs text-slate-500 capitalize">
                    {(pathway.surface || 'paved').replace(/_/g, ' ')}
                  </p>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <PathwayStatusBadge status={pathway.status} />
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-700">
                  {formatDistance(pathway.lengthM)} · {pathway.widthM} m wide
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-700">
                  {pathway.slopePercent}% slope ·{' '}
                  {pathway.hasStairs ? 'Has stairs' : pathway.hasRamp ? 'Ramp equipped' : 'Level'}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={Pencil}
                      onClick={() => openEdit(pathway)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={Trash2}
                      onClick={() => setDeleteTarget(pathway)}
                      className="text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Pathway Modal */}
      <Modal
        isOpen={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Add Campus Pathway' : 'Edit Campus Pathway'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
          <Input
            label="Pathway name"
            required
            error={errors.name?.message}
            {...register('name')}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="From place"
              required
              options={placeOptions}
              error={errors.from?.message}
              {...register('from')}
            />
            <Select
              label="To place"
              required
              options={placeOptions}
              error={errors.to?.message}
              {...register('to')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Length (m)"
              type="number"
              step="1"
              required
              error={errors.lengthM?.message}
              {...register('lengthM')}
            />
            <Input
              label="Slope (%)"
              type="number"
              step="0.1"
              required
              error={errors.slopePercent?.message}
              {...register('slopePercent')}
            />
            <Input
              label="Width (m)"
              type="number"
              step="0.1"
              required
              error={errors.widthM?.message}
              {...register('widthM')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Surface material"
              required
              error={errors.surface?.message}
              {...register('surface')}
            />
            <Select
              label="Operational status"
              required
              options={[
                { value: 'open', label: 'Open' },
                { value: 'under_repair', label: 'Under Repair' },
                { value: 'blocked', label: 'Blocked' },
              ]}
              error={errors.status?.message}
              {...register('status')}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-2 pt-1">
            {[
              { key: 'hasRamp', label: 'Ramp available' },
              { key: 'hasStairs', label: 'Contains stairs' },
              { key: 'hasLift', label: 'Lift / elevator' },
              { key: 'bidirectional', label: 'Bidirectional walkway' },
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

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {modalMode === 'create' ? 'Create Pathway' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Pathway"
      >
        <p className="text-sm text-slate-700">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This removes the
          edge from the routing graph.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={isSaving}
            onClick={async () => {
              await onDeletePathway(deleteTarget._id);
              setDeleteTarget(null);
            }}
          >
            Delete Pathway
          </Button>
        </div>
      </Modal>
    </section>
  );
}

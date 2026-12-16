import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type AddTeamMemberFormValues = z.infer<typeof schema>;

type Props = {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (values: AddTeamMemberFormValues) => void;
};

export function AddTeamMemberModal({ open, loading, onClose, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddTeamMemberFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '' },
  });

  return (
    <Modal
      open={open}
      title="Add Team Member"
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={loading}>
            {loading ? 'Saving...' : 'Add Member'}
          </Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Full name" required {...register('name')} error={errors.name?.message} />
        <Input
          label="Email"
          type="email"
          required
          {...register('email')}
          error={errors.email?.message}
        />
        <Input
          label="Temporary password"
          type="password"
          required
          {...register('password')}
          error={errors.password?.message}
        />
        <p className="text-xs text-slate-500">
          They can log in with this email and password. Role is always Team Member.
        </p>
      </form>
    </Modal>
  );
}
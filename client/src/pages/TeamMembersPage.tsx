import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { fetchTeamMembers, createTeamMember } from '../services/userService';
import { Loader } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { getErrorMessage } from '../services/api';
import { getInitials } from '../utils/format';
import {
  AddTeamMemberModal,
  AddTeamMemberFormValues,
} from '../components/team/AddTeamMemberModal';

export function TeamMembersPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const membersQuery = useQuery({
    queryKey: ['team-members'],
    queryFn: fetchTeamMembers,
  });

  const createMutation = useMutation({
    mutationFn: createTeamMember,
    onSuccess: () => {
      toast.success('Team member added');
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['team-members'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (membersQuery.isLoading) return <Loader />;
  if (membersQuery.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {getErrorMessage(membersQuery.error)}
      </div>
    );
  }

  const members = membersQuery.data || [];

  const handleSubmit = (values: AddTeamMemberFormValues) => {
    createMutation.mutate(values);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Members</h1>
          <p className="text-sm text-slate-500">People who can be assigned tasks.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Team Member
        </Button>
      </div>

      {!members.length ? (
        <EmptyState
          title="No team members"
          description="Add a team member to assign tasks to them."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Member</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Assigned Tasks</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                        {getInitials(member.name)}
                      </div>
                      <span className="font-medium text-slate-900">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{member.email}</td>
                  <td className="px-4 py-3 capitalize text-slate-600">
                    {member.role.toLowerCase()}
                  </td>
                  <td className="px-4 py-3 text-slate-900">{member.assignedTaskCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddTeamMemberModal
        open={modalOpen}
        loading={createMutation.isPending}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
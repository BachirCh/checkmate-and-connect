'use client';

import { useActionState, useState, useEffect } from 'react';
import { editMember } from '@/app/actions/members';
import { fieldClass } from '@/components/forms/FormField';
import { buttonClass } from '@/components/ui/Button';

type EditMemberModalProps = {
  member: {
    _id: string;
    name: string;
    jobTitle: string;
    company?: string;
    linkedIn?: string;
  };
  open: boolean;
  onClose: () => void;
};

export default function EditMemberModal({ member, open, onClose }: EditMemberModalProps) {
  // Local state for form fields
  const [name, setName] = useState(member.name);
  const [jobTitle, setJobTitle] = useState(member.jobTitle);
  const [company, setCompany] = useState(member.company || '');
  const [linkedIn, setLinkedIn] = useState(member.linkedIn || '');

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setName(member.name);
      setJobTitle(member.jobTitle);
      setCompany(member.company || '');
      setLinkedIn(member.linkedIn || '');
    }
  }, [open, member]);

  // Wire editMember Server Action with useActionState
  const [editState, editAction, editPending] = useActionState(
    async () => await editMember(member._id, {
      name,
      jobTitle,
      company: company || undefined,
      linkedIn: linkedIn || undefined,
    }),
    null
  );

  // Close modal on successful submission
  useEffect(() => {
    if (editState?.success) {
      onClose();
    }
  }, [editState, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-canvas/70"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative mx-4 max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-card border border-line bg-surface p-6">
        <h2 className="text-xl font-medium mb-4">Edit Member</h2>

        <form action={editAction} className="space-y-4">
          {/* Name field (required) */}
          <div>
            <label htmlFor="name" className="mb-2 block text-caption font-medium">
              Name <span className="text-negative">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={fieldClass}
            />
          </div>

          {/* Job Title field (required) */}
          <div>
            <label htmlFor="jobTitle" className="mb-2 block text-caption font-medium">
              Job Title <span className="text-negative">*</span>
            </label>
            <input
              type="text"
              id="jobTitle"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              required
              className={fieldClass}
            />
          </div>

          {/* Company field (optional) */}
          <div>
            <label htmlFor="company" className="mb-2 block text-caption font-medium">
              Company
            </label>
            <input
              type="text"
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={fieldClass}
            />
          </div>

          {/* LinkedIn field (optional) */}
          <div>
            <label htmlFor="linkedIn" className="mb-2 block text-caption font-medium">
              LinkedIn
            </label>
            <input
              type="text"
              id="linkedIn"
              value={linkedIn}
              onChange={(e) => setLinkedIn(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className={fieldClass}
            />
          </div>

          {/* Error message */}
          {editState?.error && (
            <p className="text-sm text-negative">{editState.error}</p>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={editPending}
              className={buttonClass('secondary', 'disabled:cursor-not-allowed disabled:opacity-50')}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editPending || !name.trim() || !jobTitle.trim()}
              className={buttonClass('primary', 'disabled:cursor-not-allowed disabled:opacity-50')}
            >
              {editPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

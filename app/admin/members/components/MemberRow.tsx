'use client';

import { useActionState, useState } from 'react';
import type { SanityImageSource } from '@sanity/image-url';
import { approveMember, rejectMember, deleteMember } from '@/app/actions/members';
import { urlFor } from '@/lib/sanity/imageUrl';
import EditMemberModal from './EditMemberModal';

const rowAction = 'inline-flex min-h-9 items-center rounded-pill border border-line px-3 text-micro font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:cursor-not-allowed disabled:opacity-50';

export type Member = {
  _id: string;
  name: string;
  slug: { current: string };
  photo?: SanityImageSource | null;
  jobTitle: string;
  company?: string;
  linkedIn?: string;
  status: string;
  submittedAt: string;
  approvedAt?: string;
};

type MemberRowProps = {
  member: Member;
};

export default function MemberRow({ member }: MemberRowProps) {
  const [editOpen, setEditOpen] = useState(false);

  const [approveState, approveAction, approvePending] = useActionState(
    async () => await approveMember(member._id),
    null
  );
  const [rejectState, rejectAction, rejectPending] = useActionState(
    async () => await rejectMember(member._id),
    null
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    async () => await deleteMember(member._id),
    null
  );

  return (
    <tr className="border-b border-line transition-colors last:border-b-0 hover:bg-raised">
      {/* Photo */}
      <td className="p-4">
        {/* Photos are no longer collected at /join, so only older members
            have one. Fall back to the initial rather than calling urlFor on
            an undefined asset, which throws. */}
        {member.photo ? (
          <img
            src={urlFor(member.photo).width(50).height(50).url()}
            alt={member.name}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="grid w-12 h-12 place-items-center rounded-full bg-raised font-medium text-secondary"
          >
            {member.name.trim().charAt(0).toUpperCase()}
          </div>
        )}
      </td>

      {/* Name/Title */}
      <td className="p-4">
        <div className="font-medium">{member.name}</div>
        <div className="text-sm text-secondary">{member.jobTitle}</div>
      </td>

      {/* Company */}
      <td className="p-4 text-secondary">{member.company || '-'}</td>

      {/* Submitted */}
      <td className="p-4 text-secondary text-sm">
        {new Date(member.submittedAt).toLocaleDateString()}
      </td>

      {/* Actions */}
      <td className="p-4">
        <div className="flex gap-2">
          {member.status === 'pending' && (
            <>
              <form action={approveAction}>
                <button
                  type="submit"
                  disabled={approvePending}
                  className={`${rowAction} bg-lime text-canvas hover:bg-lime/90`}
                >
                  {approvePending ? 'Approving...' : 'Approve'}
                </button>
              </form>
              <form action={rejectAction}>
                <button
                  type="submit"
                  disabled={rejectPending}
                  className={`${rowAction} text-negative hover:bg-canvas`}
                >
                  {rejectPending ? 'Rejecting...' : 'Reject'}
                </button>
              </form>
            </>
          )}
          <button
            onClick={() => setEditOpen(true)}
            className={`${rowAction} text-ink hover:bg-canvas`}
          >
            Edit
          </button>
          <form action={deleteAction}>
            <button
              type="submit"
              disabled={deletePending}
              className={`${rowAction} text-negative hover:bg-canvas`}
            >
              {deletePending ? 'Deleting...' : 'Delete'}
            </button>
          </form>
        </div>

        {/* Error messages */}
        {approveState?.error && (
          <p className="text-xs text-negative mt-1">{approveState.error}</p>
        )}
        {rejectState?.error && (
          <p className="text-xs text-negative mt-1">{rejectState.error}</p>
        )}
        {deleteState?.error && (
          <p className="text-xs text-negative mt-1">{deleteState.error}</p>
        )}

        {/* Edit Modal — must be inside <td> to avoid <tbody> > <div> nesting error */}
        {editOpen && (
          <EditMemberModal member={member} onClose={() => setEditOpen(false)} />
        )}
      </td>
    </tr>
  );
}

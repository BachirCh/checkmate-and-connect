import MemberRow from './MemberRow';

type Member = {
  _id: string;
  name: string;
  slug: { current: string };
  photo: any;
  jobTitle: string;
  company?: string;
  linkedIn?: string;
  status: string;
  submittedAt: string;
  approvedAt?: string;
};

type MemberTableProps = {
  members: Member[];
  status: string;
};

export default function MemberTable({ members, status }: MemberTableProps) {
  if (members.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-card p-8 text-center">
        <p className="text-secondary">No {status} members found</p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-line rounded-card overflow-x-auto">
      <table className="w-full">
        <thead className="bg-canvas border-b border-line">
          <tr>
            <th className="text-left p-4 text-sm font-medium text-secondary">Photo</th>
            <th className="text-left p-4 text-sm font-medium text-secondary">Name/Title</th>
            <th className="text-left p-4 text-sm font-medium text-secondary">Company</th>
            <th className="text-left p-4 text-sm font-medium text-secondary">Submitted</th>
            <th className="text-left p-4 text-sm font-medium text-secondary">Actions</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <MemberRow key={member._id} member={member} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

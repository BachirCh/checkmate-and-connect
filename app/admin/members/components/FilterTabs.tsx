'use client';

import { useRouter, useSearchParams } from 'next/navigation';

type StatusFilter = 'pending' | 'approved' | 'rejected';

export default function FilterTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentStatus = (searchParams.get('status') as StatusFilter) || 'pending';

  const handleFilterChange = (status: StatusFilter) => {
    const params = new URLSearchParams(searchParams);
    params.set('status', status);
    router.push(`?${params.toString()}`);
  };

  const tabs: { label: string; value: StatusFilter }[] = [
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ];

  return (
    <div className="border-b border-line">
      <div className="flex flex-wrap gap-x-6">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleFilterChange(tab.value)}
            className={`border-b-2 px-1 pb-3 text-ui font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lime ${
              currentStatus === tab.value
                ? 'border-lime text-lime'
                : 'border-transparent text-secondary hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

import 'server-only';

import { defineQuery } from 'next-sanity';
import { client } from './client';

type MemberOption = { _id: string; name: string; company?: string; slug?: string };
const published = { perspective: 'published', cache: 'no-store' } as const;

const approvedMembers = defineQuery(`*[_type == "member" && status == "approved"]
  | order(name asc, _id asc) { _id, name, company, "slug": slug.current }`);
const approvedMemberId = defineQuery(`*[_id == $id && _type == "member" && status == "approved"][0]._id`);
const linkedMembers = defineQuery(`*[_type == "member" && _id in $ids] { _id, name }`);

export function getApprovedMembers() {
  return client.fetch<MemberOption[]>(approvedMembers, {}, published);
}

export function getApprovedMemberId(id: string) {
  return client.fetch<string | null>(approvedMemberId, { id }, published);
}

export function getLinkedMemberNames(ids: string[]) {
  return client.fetch<Pick<MemberOption, '_id' | 'name'>[]>(linkedMembers, { ids }, published);
}

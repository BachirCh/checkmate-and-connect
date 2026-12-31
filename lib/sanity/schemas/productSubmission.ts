import { defineArrayMember, defineField, defineType } from 'sanity';
import { cloudinaryImageField } from './cloudinaryImage';

/**
 * Public submissions from /products/new, written by lib/products/submissions.ts.
 *
 * Read-only in Studio: approving in Admin → Products also creates the public
 * `product` document, which changing the status here would not do.
 */
export default defineType({
  name: 'productSubmission',
  title: 'Product submission',
  type: 'document',
  readOnly: true,
  description: 'Approve or reject submissions in Admin → Products.',
  fields: [
    defineField({
      name: 'status',
      title: 'Review status',
      type: 'string',
      options: {
        list: [
          { title: 'Pending review', value: 'pending' },
          { title: 'Approved', value: 'approved' },
          { title: 'Rejected', value: 'rejected' },
          { title: 'Deleted', value: 'deleted' },
        ],
      },
    }),
    defineField({
      name: 'listing',
      title: 'Listing',
      type: 'object',
      description: 'Empty once approved (the listing moves to a Product document) or deleted.',
      fields: [
        defineField({ name: 'title', title: 'Title', type: 'string' }),
        defineField({ name: 'sellerName', title: 'Seller name', type: 'string' }),
        defineField({ name: 'description', title: 'Description', type: 'text' }),
        defineField({ name: 'website', title: 'Website or social link', type: 'url' }),
        defineField({
          name: 'images',
          title: 'Photos',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'productPhoto',
              title: 'Product photo',
              type: 'object',
              fields: [
                cloudinaryImageField('products'),
                defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
              ],
              preview: { select: { title: 'alt', media: 'image' } },
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'listing.title', seller: 'listing.sellerName', status: 'status', media: 'listing.images.0.image' },
    prepare: ({ title, seller, status, media }) => ({
      title: title ?? `Submission (${status})`,
      subtitle: [status === 'pending' ? '⏳ Pending' : status, seller].filter(Boolean).join(' · '),
      media,
    }),
  },
});

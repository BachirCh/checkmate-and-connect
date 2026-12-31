import { defineArrayMember, defineField, defineType } from 'sanity';
import { cloudinaryImageField } from './cloudinaryImage';

export default defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Review status',
      type: 'string',
      description: 'Submissions from /products/new arrive as Pending. Choose Approved or Rejected, then Publish. Only approved listings appear on /products.',
      options: {
        list: [
          { title: 'Pending review', value: 'pending' },
          { title: 'Approved', value: 'approved' },
          { title: 'Rejected', value: 'rejected' },
        ],
        layout: 'radio',
      },
      initialValue: 'approved',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sellerName',
      title: 'Seller name (as submitted)',
      type: 'string',
      description: 'Shown publicly when no member profile is selected below.',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'website',
      title: 'Website or social link',
      type: 'url',
      validation: (Rule) => Rule.required().uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'seller',
      title: 'Seller',
      type: 'reference',
      to: [{ type: 'member' }],
      options: {
        filter: 'status == "approved"',
        disableNew: true,
      },
      description: 'Optional. Select a member to credit them instead of the submitted name.',
      validation: (Rule) =>
        Rule.custom(async (seller, { getClient }) => {
          if (!seller?._ref) return true;

          const approved = await getClient({ apiVersion: '2025-02-19' })
            .withConfig({ perspective: 'published', useCdn: false })
            .fetch<boolean>(
              'defined(*[_id == $id && _type == "member" && status == "approved"][0]._id)',
              { id: seller._ref }
            );

          return approved || 'Select a published, approved member.';
        }),
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description: 'Add 1–4 photos. The first is the catalogue cover.',
      of: [
        defineArrayMember({
          name: 'productPhoto',
          title: 'Product photo',
          type: 'object',
          fields: [
            cloudinaryImageField('products'),
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
          preview: {
            select: { title: 'alt', subtitle: 'caption', media: 'image' },
          },
        }),
      ],
      validation: (Rule) => Rule.required().min(1).max(4),
    }),
  ],
  preview: {
    select: { title: 'title', seller: 'seller.name', name: 'sellerName', status: 'status', media: 'images.0.image' },
    prepare: ({ title, seller, name, status, media }) => ({
      title,
      subtitle: `${status === 'pending' ? '⏳ Pending · ' : status === 'rejected' ? '✗ Rejected · ' : ''}${seller ?? name ?? ''}`,
      media,
    }),
  },
});

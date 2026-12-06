import { defineType, defineField } from "sanity";

export default defineType({
  name: "projects",
  title: "Projects",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "caseStudy", title: "Case Study" },
    { name: "email", title: "E-mail Preview" },
    { name: "settings", title: "Settings" },
  ],
  fields: [
    // ---------- Content ----------
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      description: "Used in the case-study link (?project=slug).",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "desc",
      title: "Description",
      type: "text",
      rows: 3,
      group: "content",
      description: "Shown as the case-study summary.",
    }),
    defineField({
      name: "demo",
      title: "Demo Link",
      type: "url",
      group: "content",
    }),
    defineField({
      name: "code",
      title: "Code Link",
      type: "url",
      group: "content",
    }),
    defineField({
      name: "imgUrl",
      title: "Image",
      type: "image",
      group: "content",
      options: { hotspot: true },
    }),
    defineField({
      name: "imgAlt",
      title: "Image Alt Text",
      type: "string",
      group: "content",
      description:
        "Optional. Leave empty if the title and description already cover the image (it will be treated as decorative). Otherwise say what it shows that the text doesn't, without repeating the title.",
    }),
    defineField({
      name: "industry",
      title: "Industry",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "eSports", value: "esports" },
          { title: "Gaming", value: "gaming" },
          { title: "Tech", value: "tech" },
        ],
        layout: "radio",
      },
      validation: (Rule) =>
        Rule.custom((value, ctx) =>
          (ctx.document as { featured?: boolean })?.featured && !value
            ? "Featured projects need an industry."
            : true
        ),
    }),

    // ---------- Case Study ----------
    defineField({
      name: "period",
      title: "Period",
      type: "string",
      group: "caseStudy",
      description: "e.g. Jul 2025",
    }),
    defineField({
      name: "highlights",
      title: "Case Study Highlights",
      type: "array",
      group: "caseStudy",
      of: [{ type: "string" }],
      validation: (Rule) => Rule.max(6),
    }),
    defineField({
      name: "keyDeliverable",
      title: "Key Deliverable",
      type: "string",
      group: "caseStudy",
      description: "The one thing this project shipped.",
    }),

    // ---------- Email Preview ----------
    defineField({
      name: "emailTemplates",
      title: "Email Templates",
      type: "array",
      group: "email",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Tab Label (e.g., 1. Index)",
              type: "string",
            }),
            defineField({
              name: "fileName",
              title: "File Name (e.g., index.html)",
              type: "string",
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "fileName" },
          },
        },
      ],
    }),

    // ---------- Settings ----------
    defineField({
      name: "featured",
      title: "Featured in Pivot Portfolio",
      type: "boolean",
      group: "settings",
      initialValue: false,
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      group: "settings",
      description: "Controls display order, lowest first (1, 2, 3...).",
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "industry", media: "imgUrl" },
  },
});

import { defineType, defineField } from "sanity";

export default defineType({
  name: "proof",
  title: "Proof",
  type: "document",
  fields: [
    defineField({
      name: "quote",
      title: "Quote",
      type: "text",
      rows: 4,
      description:
        "Keep it to a few sentences. Cards stay the same height as the longest quote.",
      validation: (Rule) => Rule.required().max(400),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      description: "Title and company, like Founder, Cioré.",
    }),
    defineField({
      name: "featured",
      title: "Show on Home",
      type: "boolean",
      description: "Turn off to hide a quote until the client approves it.",
      initialValue: true,
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: "Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: { select: { title: "name", subtitle: "quote" } },
});

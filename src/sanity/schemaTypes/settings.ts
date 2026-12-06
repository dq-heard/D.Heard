import { defineType, defineField } from "sanity";

export default defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  groups: [
    { name: "seo", title: "SEO & Identity", default: true },
    { name: "contact", title: "Contact & Socials" },
  ],
  fields: [
    defineField({
      name: "siteName",
      title: "Site name",
      type: "string",
      group: "seo",
    }),
    defineField({
      name: "titleTemplate",
      title: "Title template",
      type: "string",
      group: "seo",
      description: 'Use %s for the page title, e.g. "%s | Brand".',
    }),
    defineField({
      name: "siteUrl",
      title: "Production URL",
      type: "url",
      group: "seo",
      description: "Used for canonical URLs, OG URLs and the sitemap.",
    }),
    defineField({
      name: "description",
      title: "Default meta description",
      type: "text",
      rows: 3,
      group: "seo",
      validation: (Rule) => Rule.max(160).warning("Aim for 160 or fewer."),
    }),
    defineField({
      name: "ogImage",
      title: "Default social image (1200x630)",
      type: "image",
      group: "seo",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "noIndex",
      title: "Hide entire site from search engines",
      type: "boolean",
      group: "seo",
      description: "Turn on for staging only.",
      initialValue: false,
    }),
    defineField({
      name: "analyticsId",
      title: "Analytics project key",
      type: "string",
      group: "seo",
    }),

    defineField({
      name: "bookingUrl",
      title: "Booking URL",
      type: "url",
      group: "contact",
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      group: "contact",
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      group: "contact",
    }),
    defineField({
      name: "socials",
      title: "Socials",
      type: "array",
      group: "contact",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              options: {
                list: [
                  { title: "Facebook", value: "facebook" },
                  { title: "LinkedIn", value: "linkedin" },
                  { title: "Threads", value: "threads" },
                  { title: "Discord", value: "discord" },
                  { title: "GitHub", value: "github" },
                  { title: "Other", value: "other" },
                ],
              },
            }),
            defineField({
              name: "label",
              title: "Accessible label",
              type: "string",
              description: 'e.g. "Cedar East Studios website"',
            }),
            defineField({ name: "url", title: "URL", type: "url" }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        },
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});

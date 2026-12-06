import { defineType, defineField } from "sanity";

export default defineType({
  name: "about",
  title: "About",
  type: "document",
  fields: [
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "array",
      of: [{ type: "text", rows: 3 }],
      description: "One item per paragraph.",
    }),
    defineField({
      name: "approachTitle",
      title: "Approach Title",
      type: "string",
      initialValue: "How I Work",
    }),
    defineField({
      name: "approach",
      title: "Approach",
      type: "array",
      of: [{ type: "text", rows: 3 }],
      description: "One item per paragraph.",
    }),
    defineField({
      name: "githubUrl",
      title: "GitHub URL",
      type: "url",
      description: "Powers the GitHub Activity graph. Leave empty to hide it.",
    }),
    defineField({
      name: "resume",
      title: "Resume (PDF)",
      type: "file",
      options: { accept: "application/pdf" },
    }),
  ],
  preview: { prepare: () => ({ title: "About" }) },
});

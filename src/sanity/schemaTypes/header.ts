import { defineField } from "sanity";

export default {
  name: "header",
  title: "Header",
  type: "document",
  fields: [
    defineField({ name: "seo", title: "Homepage SEO", type: "seo" }),
    {
      name: "avatar",
      title: "Avatar",
      type: "image",
      options: {
        hotspot: true,
      },
    },
    {
      name: "role",
      title: "Role",
      type: "string",
    },
    {
      name: "desc",
      title: "Description",
      type: "string",
    },
  ],
};

// Maps the `platform` value stored in siteSettings.socials to a Bootstrap icon name.
// Keys are lowercase; add a line here when you add a platform to the schema list.
// (If the stored value already IS an icon name like "BsFacebook", it's used as is. See SideNav.)
export const socialIcons: Record<string, string> = {
  github: "BsGithub",
  linkedin: "BsLinkedin",
  bluesky: "BsBluesky",
  discord: "BsDiscord",
  twitch: "BsTwitch",
  youtube: "BsYoutube",
  instagram: "BsInstagram",
  facebook: "BsFacebook",
  threads: "BsThreadsFill",
  email: "BsEnvelopeFill",
};

export const fallbackSocialIcon = "BsLink45deg";

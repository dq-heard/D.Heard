// TODO: siteName / audience should eventually come from siteSettings in Sanity.
export const siteName = "D. Heard";

// Rendered as a list with CSS separators (screen readers read "Tech, Gaming, eSports", not "vertical bar").
export const audience = ["Tech", "Gaming", "eSports"];

export const navItems = [
  { id: "home", label: "Home", icon: "BsHouseFill", enabled: true },
  { id: "work", label: "Work", icon: "BsBriefcaseFill", enabled: true },
  { id: "services", label: "Services", icon: "BsGridFill", enabled: true },
  { id: "about", label: "About", icon: "BsPersonFill", enabled: true },
  { id: "contact", label: "Contact", icon: "BsEnvelopeFill", enabled: true },
  // Flip to true once there are published posts (and the section exists).
  { id: "blog", label: "Blog", icon: "BsPencilSquare", enabled: false },
];

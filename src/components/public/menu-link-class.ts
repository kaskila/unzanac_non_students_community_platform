// Kept out of the "use client" files: a plain value exported from one reaches Server Components as
// an error-throwing placeholder, so SiteNav (server) would print that instead of these classes.
// 18.7px bold is the smallest size WCAG counts as large text, which white on brand Azure needs.
export const menuLinkClass = "inline-flex min-h-11 items-center text-[18.7px] font-bold uppercase text-white no-underline";

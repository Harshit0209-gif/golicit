"use client";

import type { ProjectType } from "@/content/site";

export const PROJECT_EVENT = "golicit:project-type";

/** Jumps to the contact form with the project type already chosen. */
export function DemoLink({
  projectType,
  children,
  ...props
}: { projectType: ProjectType } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      href="#contact"
      onClick={() => window.dispatchEvent(new CustomEvent(PROJECT_EVENT, { detail: projectType }))}
    >
      {children}
    </a>
  );
}

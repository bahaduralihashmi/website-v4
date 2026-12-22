import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { pathFor } from "../seo";

interface PageLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  [attribute: string]: any;
  page: string;
  onNavigate: (page: string) => void;
}

/** A real link (so Google can follow it) that still switches pages instantly in the app. */
export default function PageLink({ page, onNavigate, ...rest }: PageLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onNavigate(page);
  };
  return <a {...rest} href={pathFor(page)} onClick={handleClick} />;
}

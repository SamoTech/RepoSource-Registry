"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function Navigation() {
  const path = usePathname();
  return (
    <nav aria-label="Primary navigation">
      {[
        ["/search", "Discover"],
        ["/daily", "Daily"],
        ["/collections/mcp-and-ai-agents", "MCP & Agents"],
        ["/data", "Data hub"],
        ["/compare", "Compare"],
        ["/research", "Research"],
        ["/quality", "Quality"],
      ].map(([href, label]) => (
        <Link
          prefetch={false}
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

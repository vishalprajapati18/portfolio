"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { views } from "@/data/views";
import styles from "./view-switcher.module.css";

const icons = {
  lamp: <path d="M4 17h8M8 17v-3l4-4-3-4M10.5 7.5 5 10 4 5.5 8 3z" />,
  tin: <path d="M2 10c3-4 8-4 11 0-3 4-8 4-11 0Zm11 0 4-3v6zM5.5 9.6v.1" />,
  game: <path d="M5 16.5h10M10 10.5v.1M4 4h3M8.5 4h3M13 4h3" />,
};

export default function ViewSwitcher() {
  const path = usePathname();
  const current = views.find((v) => v.href === path)?.id ?? "lamp";
  return (
    <nav className={styles.switcher} data-view={current} data-switcher aria-label="Change the look of this portfolio">
      {views.map((v) => (
        <Link
          key={v.id}
          href={v.href}
          title={v.hint}
          aria-current={v.id === current ? "page" : undefined}
          className={styles.item}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">{icons[v.id]}</svg>
          <span>{v.label}</span>
        </Link>
      ))}
    </nav>
  );
}

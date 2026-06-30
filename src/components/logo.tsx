export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden className="grid size-8 place-items-center rounded-xl bg-accent text-accent-ink">
        <svg viewBox="0 0 20 20" className="size-4.5" fill="currentColor">
          <path d="M16.9 2.2c-4.6.3-8.6 3.3-10.4 7.6L4 16.1l1.4.5.9-2.2c3.4 0 6.3-1.6 7.6-4.3-1.4.4-2.6.4-3.6.1 1.7-.6 3.3-1.8 4.4-3.5-.9.2-1.7.2-2.4 0 2.1-1 3.9-2.6 4.6-4.5Z" />
        </svg>
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">Quill</span>
    </span>
  );
}

'use client';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
}

export function EmptyState({
  title = 'Нет данных',
  description = 'В этом разделе пока ничего нет.',
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-4 opacity-30">📭</div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
      {action && (
        <a
          href={action.href}
          className="px-4 py-2 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition"
        >
          {action.label}
        </a>
      )}
    </div>
  );
}

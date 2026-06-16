type DataEmptyStateProps = {
  title: string;
  description: string;
};

export function DataEmptyState({ title, description }: DataEmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 p-6 text-center">
      <h2 className="text-sm font-semibold text-slate-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
        {description}
      </p>
    </div>
  );
}

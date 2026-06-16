type DataErrorStateProps = {
  title: string;
  description: string;
};

export function DataErrorState({ title, description }: DataErrorStateProps) {
  return (
    <div
      className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-900"
      role="alert"
    >
      <h2 className="break-words font-semibold">{title}</h2>
      <p className="mt-2 break-words leading-6 text-red-800">{description}</p>
    </div>
  );
}

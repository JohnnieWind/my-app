export function SettingsPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Settings</h1>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-6 text-slate-600">
          <p>
            Configure model providers in the server environment file. Add the
            provider name, base URL when required, and API key values to
            <code className="mx-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-800">
              .env
            </code>
            before starting the workbench services.
          </p>
          <p>
            API keys are read by the backend and are never stored in browser
            state. The web app only sends workbench requests to the local API.
          </p>
        </div>
      </div>
    </section>
  );
}

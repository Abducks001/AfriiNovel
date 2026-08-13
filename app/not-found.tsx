export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div className="max-w-xl rounded-3xl border border-border/70 bg-background/80 p-10 shadow-lg shadow-slate-900/5 backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground">Page not found</h1>
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
          The page you are looking for does not exist or has been moved. Please check the URL or return to the homepage.
        </p>
      </div>
    </div>
  );
}

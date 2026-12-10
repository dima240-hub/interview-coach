import Link from "next/link";

export default function Home() {
  return (
    <section className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-title font-semibold tracking-tight">
        Prepare for your next technical interview
      </h1>
      <p className="text-muted">
        Paste your CV and the Job Description, and practise with questions tailored to the role you
        are applying for.
      </p>
      <p>
        <Link
          href="/interviews/new"
          className="rounded-sm font-medium underline underline-offset-4 focus-ring"
        >
          Start a new Interview Session
        </Link>
      </p>
    </section>
  );
}

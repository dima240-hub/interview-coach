import Link from "next/link";
import { FOCUS_RING_CLASS_NAME } from "@/constants/focus-ring";

export default function Home() {
  return (
    <section className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-3xl font-semibold tracking-tight">
        Prepare for your next technical interview
      </h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        Paste your CV and the Job Description, and practise with questions
        tailored to the role you are applying for.
      </p>
      <p>
        <Link
          href="/interviews/new"
          className={`rounded-sm font-medium underline underline-offset-4 ${FOCUS_RING_CLASS_NAME}`}
        >
          Start a new Interview Session
        </Link>
      </p>
    </section>
  );
}

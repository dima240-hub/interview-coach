import { InterviewSessionForm } from "@/components/interview-session-form";

export default function NewInterviewSessionPage() {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-title font-semibold tracking-tight">New Interview Session</h1>
      <p className="max-w-2xl text-muted">
        Paste your CV as plain text. We use it to prepare questions tailored to your experience.
      </p>
      <InterviewSessionForm />
    </section>
  );
}

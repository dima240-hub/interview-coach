import { useId } from "react";
import { categoryLabels } from "@/constants/interview-question";
import { difficultyLabels, type InterviewQuestionListProps } from "./interview-question-list.model";

export function InterviewQuestionList({ questions }: InterviewQuestionListProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className="text-body font-semibold tracking-tight">
        Interview Questions
      </h2>
      <ol className="flex flex-col gap-4">
        {questions.map((question) => (
          <li
            key={`${question.category}-${question.text}`}
            className="flex flex-col gap-3 rounded-md border border-border bg-surface p-4"
          >
            <p className="flex gap-2 text-small">
              <span className="rounded-md border border-border px-2 py-0.5">
                {categoryLabels[question.category]}
              </span>
              <span className="rounded-md border border-border px-2 py-0.5">
                {difficultyLabels[question.difficulty]}
              </span>
            </p>
            <p>{question.text}</p>
            <details>
              <summary className="cursor-pointer font-medium focus-ring">
                What They Look For
              </summary>
              <p className="mt-2 text-muted">{question.whatTheyLookFor}</p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}

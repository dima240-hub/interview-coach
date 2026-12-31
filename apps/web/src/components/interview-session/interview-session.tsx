"use client";

import { useState } from "react";
import { InterviewFeedback } from "@/components/interview-feedback";
import { InterviewQuestionList } from "@/components/interview-question-list";
import { MockInterview } from "@/components/mock-interview";
import type { MockInterviewUIMessage } from "@/schemas/mock-interview";
import type { InterviewSessionProps } from "./interview-session.model";

export function InterviewSession({ context }: InterviewSessionProps) {
  const [isMockInterviewStarted, setIsMockInterviewStarted] = useState(false);
  const [transcript, setTranscript] = useState<MockInterviewUIMessage[]>();

  if (!isMockInterviewStarted) {
    return (
      <>
        <InterviewQuestionList questions={context.questions} />
        <button
          type="button"
          onClick={() => setIsMockInterviewStarted(true)}
          className="button-primary"
        >
          Start Mock Interview
        </button>
      </>
    );
  }

  return (
    <>
      <MockInterview context={context} onComplete={setTranscript} />
      {transcript && <InterviewFeedback context={context} messages={transcript} />}
    </>
  );
}

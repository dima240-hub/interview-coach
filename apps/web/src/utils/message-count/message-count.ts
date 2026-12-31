export type CountedMessage = { role: string; isClarification?: boolean };

export function isClarificationRequest(messages: CountedMessage[], index: number): boolean {
  return messages[index]?.role === "user" && messages[index + 1]?.isClarification === true;
}

export function countClarifications(messages: CountedMessage[]): number {
  return messages.filter((_, index) => isClarificationRequest(messages, index)).length;
}

// The Candidate message that a Clarification replies to is a request, not an Answer.
export function countAnswers(messages: CountedMessage[]): number {
  const candidateMessages = messages.filter((message) => message.role === "user").length;
  return candidateMessages - countClarifications(messages);
}

export function countAnswers(messages: { role: string }[]): number {
  return messages.filter((message) => message.role === "user").length;
}

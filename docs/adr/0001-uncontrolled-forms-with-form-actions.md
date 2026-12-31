# Uncontrolled forms submitted through form actions

Forms are uncontrolled: the browser holds the field values, the form submits with `<form action={fn}>`, the action reads `FormData`, and pending state and errors come from React 19's `useActionState`. We chose this over controlled inputs (`useState` per field) because it is the model the Next.js App Router is built around: the same form later submits to a Server Action without changes, and it can work before JavaScript loads.

## Consequences

- Validation runs on submit, not on every keystroke. Live feedback (such as a character counter) needs a small piece of client state added on purpose.
- React resets an uncontrolled form after its action finishes, so an action that fails validation must return the submitted values for the fields to show them again.
- The CV form no longer works before JavaScript loads: its action is wrapped in the browser, so a request that never reaches the server shows an error instead of breaking the page. The Mock Interview needs JavaScript anyway.

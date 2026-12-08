Repair-002 technical lint prompt

Evidence: targeted ESLint reports `finalsource/be/src/modules/account/order-history.controller.ts:15` for an unsafe argument caused by passing Express's `request.body` (`any`) directly to `Object.keys`.

Objective: narrow the request body to an `unknown` object before checking whether a GET body is present.

Boundaries: change only the local type narrowing in the UC-015 controller. Preserve validation behavior, endpoint shape, and error message. Do not add tests or security logic.

# repair-006 — focus the first invalid review field

Category: ui

Trigger: ui_review

Source revision: `d3d8dfd82aaa580035471b4cd90df89e15de6df9`

The review modal renders local and server field errors but does not move keyboard focus to the first invalid field as required by Prompt D. Add a feedback ref and a focused effect that prioritizes rating, then feedback, whenever field errors are applied. Preserve initial dialog focus, focus containment, pending-state controls, visual tokens and all submission behavior.

# RQ3 implementation loop

`A-D coding prompt -> run activation -> generate -> first-pass telemetry -> build/runtime/UI/flow evidence -> AI-directed repair (max 10) -> close repair loop -> isolated read-only security assessment -> final metrics/hash`

Generation and repair contexts must not read the security resource, selected SRs or security assessment. Every repair counts in total time/tokens and `all_sub_prompt_count`; `security_repair_sub_prompt_count` is retained as `0`. Do not create or run test cases.

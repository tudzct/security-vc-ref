# Backend TypeScript and validation rules

## TypeScript

- Preserve strict typing. Avoid `any`, unsafe casts, non-null assertions and boxed primitive types.
- Type public service return values and external boundaries. Narrow caught errors from `unknown`.
- Use readonly DTO properties where mutation is unnecessary; use string unions/project enums consistently.
- Separate input DTO, persistence entity and response DTO when their field sets differ.

## Nest ValidationPipe and class-validator

- Use DTO classes with focused decorators for type, length, enum, numeric range, date and nested constraints.
- Preserve the project's established global ValidationPipe configuration and compatibility behavior.
- Add `@Type` for nested/converted values where class-transformer requires it; do not assume query strings are numbers/booleans.
- Do not use `skipMissingProperties` for create DTOs. For updates, use explicit optional/mapped fields while retaining constraints.
- Validation enforces shape; services still enforce business rules and database-dependent uniqueness.

Official basis:

- https://www.typescriptlang.org/docs/handbook/2/basic-types.html
- https://docs.nestjs.com/techniques/validation
- https://github.com/typestack/class-validator

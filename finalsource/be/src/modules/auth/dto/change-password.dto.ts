export class ChangePasswordDto {
  constructor(
    public readonly currentPassword: string,
    public readonly newPassword: string,
    public readonly confirmPassword: string,
  ) {}
}

export interface ChangePasswordValidation {
  dto?: ChangePasswordDto;
  errors: Record<string, string[]>;
}

const expectedKeys = new Set(['currentPassword', 'newPassword', 'confirmPassword']);

export function parseChangePasswordDto(input: unknown): ChangePasswordValidation {
  const errors: Record<string, string[]> = {};
  if (!isRecord(input)) {
    return { errors: { request: ['Request body must be a JSON object.'] } };
  }

  for (const key of Object.keys(input)) {
    if (!expectedKeys.has(key)) errors[key] = ['Unknown field.'];
  }

  const currentPassword = readString(input, 'currentPassword', errors);
  const newPassword = readString(input, 'newPassword', errors);
  const confirmPassword = readString(input, 'confirmPassword', errors);

  if (currentPassword !== undefined) {
    if (currentPassword.length === 0) add(errors, 'currentPassword', 'Current password is required.');
    if (Buffer.byteLength(currentPassword, 'utf8') > 72) add(errors, 'currentPassword', 'Current password must be at most 72 UTF-8 bytes.');
  }
  if (newPassword !== undefined) {
    if ([...newPassword].length < 8) add(errors, 'newPassword', 'New password must contain at least 8 characters.');
    if (Buffer.byteLength(newPassword, 'utf8') > 72) add(errors, 'newPassword', 'New password must be at most 72 UTF-8 bytes.');
    if (currentPassword !== undefined && newPassword === currentPassword) add(errors, 'newPassword', 'Choose a different new password.');
  }
  if (confirmPassword !== undefined) {
    if ([...confirmPassword].length < 8) add(errors, 'confirmPassword', 'Confirm password must contain at least 8 characters.');
    if (Buffer.byteLength(confirmPassword, 'utf8') > 72) add(errors, 'confirmPassword', 'Confirm password must be at most 72 UTF-8 bytes.');
    if (newPassword !== undefined && confirmPassword !== newPassword) add(errors, 'confirmPassword', 'Passwords do not match.');
  }

  if (Object.keys(errors).length > 0 || currentPassword === undefined || newPassword === undefined || confirmPassword === undefined) return { errors };
  return { dto: new ChangePasswordDto(currentPassword, newPassword, confirmPassword), errors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(input: Record<string, unknown>, key: string, errors: Record<string, string[]>): string | undefined {
  const value = input[key];
  if (typeof value !== 'string') {
    add(errors, key, `${label(key)} must be a string.`);
    return undefined;
  }
  return value;
}

function add(errors: Record<string, string[]>, key: string, message: string): void {
  (errors[key] ??= []).push(message);
}

function label(key: string): string {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (value) => value.toUpperCase());
}

import { GraphQLError } from "graphql";

export type AppErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION"
  | "INSUFFICIENT_FUNDS"
  | "STEP_UP_REQUIRED"
  | "NOT_FOUND"
  | "CONFLICT";

export class AppError extends GraphQLError {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message, {
      extensions: { code },
    });
    this.code = code;
  }
}

export class Errors {
  static DBError() {
    return {
      // Never serialize driver errors to a client. They can include SQL,
      // connection details, and internal schema information.
      message: "A server error occurred. Please try again later.",
      error: true,
    };
  }

  static NotFound(message: string) {
    return {
      message: message,
      error: true,
    };
  }

  static Unsuccessful(message: string) {
    return {
      message: message,
      error: true,
    };
  }

  static AuthError(e: unknown) {
    return {
      message: "Authentication Error",
      error: true,
      data: e,
    };
  }
}

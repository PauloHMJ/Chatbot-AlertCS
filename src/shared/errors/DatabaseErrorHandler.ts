import { ProviderError } from './Error';

export async function withDatabaseErrorHandling<T>(
  operation: () => Promise<T>,
  errorMessage: string
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error('[Database Error]', error);
    throw new ProviderError(
      500,
      'Database',
      'Database Error',
      errorMessage
    );
  }
}

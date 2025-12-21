import { toast } from "sonner";

/**
 * Handles database errors securely by:
 * 1. Logging detailed errors only in development
 * 2. Showing user-friendly messages without exposing internals
 */
export const handleDatabaseError = (error: any, operation: string) => {
  // Log full details for debugging only in development
  if (import.meta.env.DEV) {
    console.error(`Database error during ${operation}:`, error);
  }
  
  // Map error codes to user-friendly messages
  const userMessage = error?.code === '23505' 
    ? 'This item already exists'
    : error?.code === '23503'
    ? 'Cannot perform this action due to related data'
    : error?.code === '42501'
    ? 'You do not have permission to perform this action'
    : error?.code === '23514'
    ? 'The provided data is invalid'
    : error?.code === 'PGRST116'
    ? 'The requested item was not found'
    : `Failed to ${operation}. Please try again.`;
    
  toast.error(userMessage);
};

/**
 * Handles authentication errors securely
 */
export const handleAuthError = (error: any) => {
  // Log full details for debugging only in development
  if (import.meta.env.DEV) {
    console.error('Authentication error:', error);
  }
  
  // Map common auth error messages to user-friendly versions
  const errorMessage = error?.message?.toLowerCase() || '';
  
  let userMessage = 'An authentication error occurred. Please try again.';
  
  if (errorMessage.includes('invalid login credentials')) {
    userMessage = 'Invalid email or password';
  } else if (errorMessage.includes('email not confirmed')) {
    userMessage = 'Please verify your email address';
  } else if (errorMessage.includes('user already registered')) {
    userMessage = 'An account with this email already exists';
  } else if (errorMessage.includes('password')) {
    userMessage = 'Password does not meet requirements';
  } else if (errorMessage.includes('rate limit')) {
    userMessage = 'Too many attempts. Please wait and try again.';
  }
  
  toast.error(userMessage);
};

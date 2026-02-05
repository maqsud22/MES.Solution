import { AxiosError } from 'axios';

export const getApiErrorMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'message' in error) {
    const axiosError = error as AxiosError<{ message?: string; errors?: Record<string, string[]> }>;
    if (axiosError.response?.data) {
      const data = axiosError.response.data;
      if (data.message) return data.message;
      if (data.errors) {
        return Object.values(data.errors)
          .flat()
          .join(', ');
      }
    }
    return axiosError.message;
  }
  return 'Unexpected error';
};

export const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

import '@testing-library/jest-dom';

declare global {
  namespace jest {
    interface Matchers<R> {
      toBeInTheDocument(): R;
      toHaveAttribute(attr: string, value?: string): R;
      toHaveBeenCalledWith(...args: any[]): R;
    }
  }
}

// Extend expect
declare module 'expect' {
  interface AsymmetricMatchers {
    toBeInTheDocument(): void;
    toHaveAttribute(attr: string, value?: string): void;
    toHaveBeenCalledWith(...args: any[]): void;
  }
  interface Matchers<R> {
    toBeInTheDocument(): R;
    toHaveAttribute(attr: string, value?: string): R;
    toHaveBeenCalledWith(...args: any[]): R;
  }
}

// Add objectContaining to expect
declare global {
  namespace jest {
    interface Expect {
      objectContaining(obj: any): any;
      stringContaining(str: string): any;
      any(constructor: any): any;
    }
  }
} 
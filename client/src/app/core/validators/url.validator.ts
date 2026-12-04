import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class UrlValidator {
  static ValidUrl(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value === null || value === undefined || value === '') {
        return null;
      }
      if (typeof value !== 'string') {
        return { invalidUrl: true };
      }

      const trimmed = value.trim();
      const containsWhitespace =
        trimmed.includes(' ') ||
        trimmed.includes('\t') ||
        trimmed.includes('\n') ||
        trimmed.includes('\r');
      if (containsWhitespace) {
        return { invalidUrl: true };
      }

      try {
        const url = new URL(trimmed);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          return { invalidUrl: true };
        }
        if (url.hostname === '') {
          return { invalidUrl: true };
        }
        return null;
      } catch {
        return { invalidUrl: true };
      }
    };
  }
}

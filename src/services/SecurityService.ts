import { Preferences } from '@capacitor/preferences';
import CryptoJS from 'crypto-js';

export class SecurityService {
  private static readonly ENCRYPTION_KEY = 'todo-app-secure-key-2024';
  private static readonly SALT = 'todo-app-salt-2024';

  // Simple encryption for sensitive data
  static encrypt(text: string): string {
    try {
      const encrypted = CryptoJS.AES.encrypt(text, this.ENCRYPTION_KEY).toString();
      return encrypted;
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  // Simple decryption for sensitive data
  static decrypt(encryptedText: string): string {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedText, this.ENCRYPTION_KEY);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  // Hash password for local storage (additional security layer)
  static hashPassword(password: string): string {
    return CryptoJS.SHA256(password + this.SALT).toString();
  }

  // Generate secure random token
  static generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Validate password strength
  static validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length < 8) {
      feedback.push('La contraseña debe tener al menos 8 caracteres');
    } else {
      score += 1;
    }

    if (!/[A-Z]/.test(password)) {
      feedback.push('Debe contener al menos una letra mayúscula');
    } else {
      score += 1;
    }

    if (!/[a-z]/.test(password)) {
      feedback.push('Debe contener al menos una letra minúscula');
    } else {
      score += 1;
    }

    if (!/\d/.test(password)) {
      feedback.push('Debe contener al menos un número');
    } else {
      score += 1;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      feedback.push('Debe contener al menos un carácter especial');
    } else {
      score += 1;
    }

    return {
      isValid: score >= 4,
      score,
      feedback,
    };
  }

  // Sanitize input to prevent XSS
  static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  }

  // Validate email format
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Rate limiting for authentication attempts
  static async checkRateLimit(identifier: string): Promise<boolean> {
    try {
      const key = `rate_limit_${identifier}`;
      const result = await Preferences.get({ key });
      
      if (result.value) {
        const attempts = JSON.parse(result.value);
        const now = Date.now();
        const timeWindow = 15 * 60 * 1000; // 15 minutes
        
        // Remove old attempts
        const recentAttempts = attempts.filter((time: number) => now - time < timeWindow);
        
        if (recentAttempts.length >= 5) {
          return false; // Rate limit exceeded
        }
        
        // Add current attempt
        recentAttempts.push(now);
        await Preferences.set({
          key,
          value: JSON.stringify(recentAttempts),
        });
      } else {
        // First attempt
        await Preferences.set({
          key,
          value: JSON.stringify([Date.now()]),
        });
      }
      
      return true;
    } catch (error) {
      console.error('Rate limit check error:', error);
      return true; // Allow on error to avoid blocking legitimate users
    }
  }

  // Clear rate limit data
  static async clearRateLimit(identifier: string): Promise<void> {
    try {
      const key = `rate_limit_${identifier}`;
      await Preferences.remove({ key });
    } catch (error) {
      console.error('Error clearing rate limit:', error);
    }
  }

  // Security audit logging
  static async logSecurityEvent(event: string, details?: any): Promise<void> {
    try {
      const logEntry = {
        timestamp: new Date().toISOString(),
        event,
        details: details || {},
        userAgent: navigator.userAgent,
      };

      const key = `security_log_${Date.now()}`;
      await Preferences.set({
        key,
        value: JSON.stringify(logEntry),
      });

      // Keep only last 100 log entries
      await this.cleanupSecurityLogs();
    } catch (error) {
      console.error('Security logging error:', error);
    }
  }

  // Clean up old security logs
  private static async cleanupSecurityLogs(): Promise<void> {
    try {
      const keys = await Preferences.keys();
      const logKeys = keys.keys.filter(key => key.startsWith('security_log_'));
      
      if (logKeys.length > 100) {
        // Sort by timestamp and remove oldest
        const sortedKeys = logKeys.sort();
        const keysToRemove = sortedKeys.slice(0, logKeys.length - 100);
        
        for (const key of keysToRemove) {
          await Preferences.remove({ key });
        }
      }
    } catch (error) {
      console.error('Security log cleanup error:', error);
    }
  }

  // Get security logs (for debugging)
  static async getSecurityLogs(): Promise<any[]> {
    try {
      const keys = await Preferences.keys();
      const logKeys = keys.keys.filter(key => key.startsWith('security_log_'));
      
      const logs = [];
      for (const key of logKeys) {
        const result = await Preferences.get({ key });
        if (result.value) {
          logs.push(JSON.parse(result.value));
        }
      }
      
      return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (error) {
      console.error('Error getting security logs:', error);
      return [];
    }
  }
}

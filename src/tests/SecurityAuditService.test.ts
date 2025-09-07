import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SecurityAuditService } from '../services/SecurityAuditService';
import { SecurityService } from '../services/SecurityService';

// Mock SecurityService
vi.mock('../services/SecurityService', () => ({
  SecurityService: {
    getSecurityLogs: vi.fn(),
    encrypt: vi.fn(),
    decrypt: vi.fn(),
    generateSecureToken: vi.fn(),
    validatePasswordStrength: vi.fn(),
    sanitizeInput: vi.fn(),
  }
}));

describe('SecurityAuditService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('performSecurityAudit', () => {
    it('should pass audit with no security issues', async () => {
      vi.mocked(SecurityService.getSecurityLogs).mockResolvedValue([]);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.decrypt).mockReturnValue('test-encryption-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });

      const result = await SecurityAuditService.performSecurityAudit();

      expect(result.score).toBe(100);
      expect(result.passed).toBe(true);
      expect(result.issues).toHaveLength(0);
    });

    it('should detect multiple failed login attempts', async () => {
      const mockLogs = Array(15).fill(null).map((_, i) => ({
        event: 'LOGIN_FAILED',
        timestamp: new Date(Date.now() - i * 1000).toISOString(),
        details: { email: 'test@example.com' }
      }));

      vi.mocked(SecurityService.getSecurityLogs).mockResolvedValue(mockLogs);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.decrypt).mockReturnValue('test-encryption-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });

      const result = await SecurityAuditService.performSecurityAudit();

      expect(result.score).toBeLessThan(100);
      expect(result.issues).toContain('Multiple failed login attempts detected');
      expect(result.recommendations).toContain('Consider implementing account lockout after failed attempts');
    });

    it('should detect encryption issues', async () => {
      vi.mocked(SecurityService.getSecurityLogs).mockResolvedValue([]);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.decrypt).mockReturnValue('wrong-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });

      const result = await SecurityAuditService.performSecurityAudit();

      expect(result.score).toBeLessThan(100);
      expect(result.issues).toContain('Data encryption/decryption not working properly');
    });

    it('should detect weak password validation', async () => {
      vi.mocked(SecurityService.getSecurityLogs).mockResolvedValue([]);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.decrypt).mockReturnValue('test-encryption-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: true,
        score: 5,
        feedback: []
      });

      const result = await SecurityAuditService.performSecurityAudit();

      expect(result.score).toBeLessThan(100);
      expect(result.issues).toContain('Password strength validation not working properly');
    });
  });

  describe('performPenetrationTest', () => {
    it('should pass penetration test with no vulnerabilities', async () => {
      vi.mocked(SecurityService.sanitizeInput).mockImplementation(input => 
        input.replace(/<script>/g, '').replace(/javascript:/gi, '')
      );
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });
      vi.mocked(SecurityService.checkRateLimit).mockResolvedValue(false);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));

      const result = await SecurityAuditService.performPenetrationTest();

      expect(result.passed).toBe(true);
      expect(result.vulnerabilities).toHaveLength(0);
      expect(result.severity).toBe('LOW');
    });

    it('should detect XSS vulnerability', async () => {
      vi.mocked(SecurityService.sanitizeInput).mockReturnValue('<script>alert("XSS")</script>');
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });
      vi.mocked(SecurityService.checkRateLimit).mockResolvedValue(false);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));

      const result = await SecurityAuditService.performPenetrationTest();

      expect(result.passed).toBe(false);
      expect(result.vulnerabilities).toContain('XSS vulnerability detected in input sanitization');
      expect(result.severity).toBe('HIGH');
    });

    it('should detect SQL injection vulnerability', async () => {
      vi.mocked(SecurityService.sanitizeInput).mockReturnValue("'; DROP TABLE users; --");
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });
      vi.mocked(SecurityService.checkRateLimit).mockResolvedValue(false);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));

      const result = await SecurityAuditService.performPenetrationTest();

      expect(result.passed).toBe(false);
      expect(result.vulnerabilities).toContain('SQL injection vulnerability detected');
      expect(result.severity).toBe('CRITICAL');
    });

    it('should detect encryption vulnerability', async () => {
      vi.mocked(SecurityService.sanitizeInput).mockImplementation(input => 
        input.replace(/<script>/g, '').replace(/javascript:/gi, '')
      );
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });
      vi.mocked(SecurityService.checkRateLimit).mockResolvedValue(false);
      vi.mocked(SecurityService.encrypt).mockReturnValue('sensitive-user-data'); // Same as input
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));

      const result = await SecurityAuditService.performPenetrationTest();

      expect(result.passed).toBe(false);
      expect(result.vulnerabilities).toContain('Data encryption not working - data stored in plain text');
      expect(result.severity).toBe('CRITICAL');
    });
  });

  describe('generateSecurityReport', () => {
    it('should generate comprehensive security report', async () => {
      vi.mocked(SecurityService.getSecurityLogs).mockResolvedValue([]);
      vi.mocked(SecurityService.encrypt).mockReturnValue('encrypted-data');
      vi.mocked(SecurityService.decrypt).mockReturnValue('test-encryption-data');
      vi.mocked(SecurityService.generateSecureToken).mockReturnValue('a'.repeat(64));
      vi.mocked(SecurityService.validatePasswordStrength).mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Password too weak']
      });
      vi.mocked(SecurityService.sanitizeInput).mockImplementation(input => 
        input.replace(/<script>/g, '').replace(/javascript:/gi, '')
      );
      vi.mocked(SecurityService.checkRateLimit).mockResolvedValue(false);

      const report = await SecurityAuditService.generateSecurityReport();

      expect(report).toContain('SECURITY AUDIT REPORT');
      expect(report).toContain('PENETRATION TEST RESULTS');
      expect(report).toContain('OVERALL SECURITY STATUS');
      expect(report).toContain('Date:');
      expect(report).toContain('Audit Score:');
    });
  });
});

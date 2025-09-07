import { SecurityService } from './SecurityService';

export class SecurityAuditService {
  // Perform comprehensive security audit
  static async performSecurityAudit(): Promise<{
    score: number;
    issues: string[];
    recommendations: string[];
    passed: boolean;
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let score = 100;

    try {
      // 1. Check for security logs
      const securityLogs = await SecurityService.getSecurityLogs();
      const recentFailedLogins = securityLogs.filter(log => 
        log.event === 'LOGIN_FAILED' && 
        new Date(log.timestamp).getTime() > Date.now() - 24 * 60 * 60 * 1000
      );

      if (recentFailedLogins.length > 10) {
        issues.push('Multiple failed login attempts detected');
        recommendations.push('Consider implementing account lockout after failed attempts');
        score -= 15;
      }

      // 2. Check for rate limiting violations
      const rateLimitViolations = securityLogs.filter(log => 
        log.event.includes('RATE_LIMIT_EXCEEDED')
      );

      if (rateLimitViolations.length > 0) {
        issues.push('Rate limiting violations detected');
        recommendations.push('Monitor and investigate rate limiting triggers');
        score -= 10;
      }

      // 3. Check for weak password attempts
      const weakPasswordAttempts = securityLogs.filter(log => 
        log.event === 'WEAK_PASSWORD_ATTEMPT'
      );

      if (weakPasswordAttempts.length > 0) {
        issues.push('Weak password attempts detected');
        recommendations.push('Enforce stronger password policies');
        score -= 5;
      }

      // 4. Check for invalid email formats
      const invalidEmailAttempts = securityLogs.filter(log => 
        log.event === 'INVALID_EMAIL_FORMAT'
      );

      if (invalidEmailAttempts.length > 0) {
        issues.push('Invalid email format attempts detected');
        recommendations.push('Improve client-side validation');
        score -= 5;
      }

      // 5. Check for XSS attempts
      const xssAttempts = securityLogs.filter(log => 
        log.details && JSON.stringify(log.details).includes('<script>')
      );

      if (xssAttempts.length > 0) {
        issues.push('Potential XSS attempts detected');
        recommendations.push('Review input sanitization');
        score -= 20;
      }

      // 6. Check for SQL injection attempts
      const sqlInjectionAttempts = securityLogs.filter(log => 
        log.details && JSON.stringify(log.details).toLowerCase().includes('union select')
      );

      if (sqlInjectionAttempts.length > 0) {
        issues.push('Potential SQL injection attempts detected');
        recommendations.push('Review database query security');
        score -= 25;
      }

      // 7. Check for suspicious user agents
      const suspiciousUserAgents = securityLogs.filter(log => 
        log.userAgent && (
          log.userAgent.includes('bot') || 
          log.userAgent.includes('crawler') ||
          log.userAgent.includes('scanner')
        )
      );

      if (suspiciousUserAgents.length > 0) {
        issues.push('Suspicious user agents detected');
        recommendations.push('Implement bot detection and blocking');
        score -= 10;
      }

      // 8. Check for data encryption
      try {
        const testData = 'test-encryption-data';
        const encrypted = SecurityService.encrypt(testData);
        const decrypted = SecurityService.decrypt(encrypted);
        
        if (decrypted !== testData) {
          issues.push('Data encryption/decryption not working properly');
          recommendations.push('Fix encryption implementation');
          score -= 30;
        }
      } catch (error) {
        issues.push('Data encryption service not available');
        recommendations.push('Implement proper data encryption');
        score -= 30;
      }

      // 9. Check for secure token handling
      try {
        const testToken = SecurityService.generateSecureToken();
        if (testToken.length < 32) {
          issues.push('Token generation not secure enough');
          recommendations.push('Use longer, more secure tokens');
          score -= 10;
        }
      } catch (error) {
        issues.push('Token generation service not available');
        recommendations.push('Implement secure token generation');
        score -= 15;
      }

      // 10. Check for password strength validation
      const weakPasswords = ['123456', 'password', 'admin', 'test'];
      for (const weakPassword of weakPasswords) {
        const validation = SecurityService.validatePasswordStrength(weakPassword);
        if (validation.isValid) {
          issues.push('Password strength validation not working properly');
          recommendations.push('Strengthen password validation rules');
          score -= 20;
          break;
        }
      }

      return {
        score: Math.max(0, score),
        issues,
        recommendations,
        passed: score >= 80
      };

    } catch (error) {
      console.error('Security audit failed:', error);
      return {
        score: 0,
        issues: ['Security audit service failed'],
        recommendations: ['Fix security audit implementation'],
        passed: false
      };
    }
  }

  // Perform penetration testing simulation
  static async performPenetrationTest(): Promise<{
    vulnerabilities: string[];
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    passed: boolean;
  }> {
    const vulnerabilities: string[] = [];
    let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    try {
      // 1. Test for XSS vulnerabilities
      const xssPayloads = [
        '<script>alert("XSS")</script>',
        'javascript:alert("XSS")',
        '<img src=x onerror=alert("XSS")>',
        '<svg onload=alert("XSS")>'
      ];

      for (const payload of xssPayloads) {
        const sanitized = SecurityService.sanitizeInput(payload);
        if (sanitized.includes('<script>') || sanitized.includes('javascript:')) {
          vulnerabilities.push('XSS vulnerability detected in input sanitization');
          severity = 'HIGH';
          break;
        }
      }

      // 2. Test for SQL injection vulnerabilities
      const sqlPayloads = [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "'; INSERT INTO users VALUES ('hacker', 'password'); --"
      ];

      for (const payload of sqlPayloads) {
        const sanitized = SecurityService.sanitizeInput(payload);
        if (sanitized.toLowerCase().includes('drop table') || 
            sanitized.toLowerCase().includes('insert into')) {
          vulnerabilities.push('SQL injection vulnerability detected');
          severity = 'CRITICAL';
          break;
        }
      }

      // 3. Test for authentication bypass
      try {
        const weakPassword = '123456';
        const validation = SecurityService.validatePasswordStrength(weakPassword);
        if (validation.isValid) {
          vulnerabilities.push('Weak password validation allows insecure passwords');
          severity = severity === 'LOW' ? 'MEDIUM' : severity;
        }
      } catch (error) {
        vulnerabilities.push('Password validation service not available');
        severity = 'HIGH';
      }

      // 4. Test for rate limiting bypass
      try {
        // Simulate rapid requests
        const promises = [];
        for (let i = 0; i < 10; i++) {
          promises.push(SecurityService.checkRateLimit('test-user'));
        }
        const results = await Promise.all(promises);
        
        if (results.every(result => result === true)) {
          vulnerabilities.push('Rate limiting not properly implemented');
          severity = severity === 'LOW' ? 'MEDIUM' : severity;
        }
      } catch (error) {
        vulnerabilities.push('Rate limiting service not available');
        severity = 'HIGH';
      }

      // 5. Test for data encryption
      try {
        const sensitiveData = 'sensitive-user-data';
        const encrypted = SecurityService.encrypt(sensitiveData);
        
        if (encrypted === sensitiveData) {
          vulnerabilities.push('Data encryption not working - data stored in plain text');
          severity = 'CRITICAL';
        }
      } catch (error) {
        vulnerabilities.push('Data encryption service not available');
        severity = 'CRITICAL';
      }

      // 6. Test for secure token generation
      try {
        const token1 = SecurityService.generateSecureToken();
        const token2 = SecurityService.generateSecureToken();
        
        if (token1 === token2) {
          vulnerabilities.push('Token generation not random - predictable tokens');
          severity = 'HIGH';
        }
        
        if (token1.length < 32) {
          vulnerabilities.push('Generated tokens are too short');
          severity = severity === 'LOW' ? 'MEDIUM' : severity;
        }
      } catch (error) {
        vulnerabilities.push('Token generation service not available');
        severity = 'HIGH';
      }

      return {
        vulnerabilities,
        severity,
        passed: vulnerabilities.length === 0
      };

    } catch (error) {
      console.error('Penetration test failed:', error);
      return {
        vulnerabilities: ['Penetration testing service failed'],
        severity: 'CRITICAL',
        passed: false
      };
    }
  }

  // Generate security report
  static async generateSecurityReport(): Promise<string> {
    const audit = await this.performSecurityAudit();
    const penetrationTest = await this.performPenetrationTest();
    
    const report = `
SECURITY AUDIT REPORT
====================
Date: ${new Date().toISOString()}
Audit Score: ${audit.score}/100
Status: ${audit.passed ? 'PASSED' : 'FAILED'}

SECURITY AUDIT RESULTS:
- Issues Found: ${audit.issues.length}
- Recommendations: ${audit.recommendations.length}

Issues:
${audit.issues.map(issue => `- ${issue}`).join('\n')}

Recommendations:
${audit.recommendations.map(rec => `- ${rec}`).join('\n')}

PENETRATION TEST RESULTS:
- Vulnerabilities Found: ${penetrationTest.vulnerabilities.length}
- Severity: ${penetrationTest.severity}
- Status: ${penetrationTest.passed ? 'PASSED' : 'FAILED'}

Vulnerabilities:
${penetrationTest.vulnerabilities.map(vuln => `- ${vuln}`).join('\n')}

OVERALL SECURITY STATUS: ${audit.passed && penetrationTest.passed ? 'SECURE' : 'NEEDS ATTENTION'}
`;

    return report;
  }
}

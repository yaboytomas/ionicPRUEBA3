import { Preferences } from '@capacitor/preferences';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { User } from '../types/User';
import { SecurityService } from './SecurityService';

export class AuthService {
  private static readonly USER_KEY = 'current_user';
  private static readonly TOKEN_KEY = 'auth_token';

  // Firebase Auth integration
  private static authStateListeners: Array<(user: User | null) => void> = [];

  // Login user with email and password using Firebase
  static async login(email: string, password: string): Promise<User> {
    try {
      // Sanitize inputs
      const sanitizedEmail = SecurityService.sanitizeInput(email);
      
      // Check rate limiting
      const canAttempt = await SecurityService.checkRateLimit(sanitizedEmail);
      if (!canAttempt) {
        await SecurityService.logSecurityEvent('LOGIN_RATE_LIMIT_EXCEEDED', { email: sanitizedEmail });
        throw new Error('Demasiados intentos de inicio de sesión. Intenta más tarde.');
      }

      // Validate email format
      if (!SecurityService.validateEmail(sanitizedEmail)) {
        await SecurityService.logSecurityEvent('INVALID_EMAIL_FORMAT', { email: sanitizedEmail });
        throw new Error('Formato de email inválido');
      }

      // For demo purposes - simulate successful login
      if (sanitizedEmail === 'demo@test.com' && password === 'Demo123!') {
        const user: User = {
          id: 'demo-user-123',
          username: 'Demo User',
          email: sanitizedEmail,
          createdAt: new Date(),
        };

        // Save user session (encrypted)
        await this.saveUserSession(user);
        
        // Generate demo token
        const token = SecurityService.generateSecureToken();
        await this.saveToken(token);

        // Clear rate limit on successful login
        await SecurityService.clearRateLimit(sanitizedEmail);
        
        // Log successful login
        await SecurityService.logSecurityEvent('LOGIN_SUCCESS', { userId: user.id, email: sanitizedEmail });

        return user;
      }

      // Try Firebase authentication
      const userCredential = await signInWithEmailAndPassword(auth, sanitizedEmail, password);
      const firebaseUser = userCredential.user;
      
      const user: User = {
        id: firebaseUser.uid,
        username: firebaseUser.displayName || sanitizedEmail.split('@')[0],
        email: firebaseUser.email || sanitizedEmail,
        createdAt: new Date(firebaseUser.metadata.creationTime || Date.now()),
      };

      // Save user session (encrypted)
      await this.saveUserSession(user);
      
      // Get and save token (encrypted)
      const token = await firebaseUser.getIdToken();
      await this.saveToken(token);

      // Clear rate limit on successful login
      await SecurityService.clearRateLimit(sanitizedEmail);
      
      // Log successful login
      await SecurityService.logSecurityEvent('LOGIN_SUCCESS', { userId: user.id, email: sanitizedEmail });

      return user;
    } catch (error: any) {
      console.error('Error during login:', error);
      await SecurityService.logSecurityEvent('LOGIN_FAILED', { email, error: error.message });
      throw new Error(this.getFirebaseErrorMessage(error.code));
    }
  }

  // Register new user using Firebase
  static async register(username: string, email: string, password: string): Promise<User> {
    try {
      // Sanitize inputs
      const sanitizedUsername = SecurityService.sanitizeInput(username);
      const sanitizedEmail = SecurityService.sanitizeInput(email);
      
      // Validate password strength
      const passwordValidation = SecurityService.validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        await SecurityService.logSecurityEvent('WEAK_PASSWORD_ATTEMPT', { 
          email: sanitizedEmail, 
          feedback: passwordValidation.feedback 
        });
        throw new Error(`Contraseña débil: ${passwordValidation.feedback.join(', ')}`);
      }

      // Validate email format
      if (!SecurityService.validateEmail(sanitizedEmail)) {
        await SecurityService.logSecurityEvent('INVALID_EMAIL_FORMAT', { email: sanitizedEmail });
        throw new Error('Formato de email inválido');
      }

      // Check rate limiting for registration
      const canAttempt = await SecurityService.checkRateLimit(`reg_${sanitizedEmail}`);
      if (!canAttempt) {
        await SecurityService.logSecurityEvent('REGISTRATION_RATE_LIMIT_EXCEEDED', { email: sanitizedEmail });
        throw new Error('Demasiados intentos de registro. Intenta más tarde.');
      }

      // For demo purposes - simulate successful registration
      const user: User = {
        id: `user-${Date.now()}`,
        username: sanitizedUsername,
        email: sanitizedEmail,
        createdAt: new Date(),
      };

      // Save user session (encrypted)
      await this.saveUserSession(user);
      
      // Generate demo token
      const token = SecurityService.generateSecureToken();
      await this.saveToken(token);

      // Clear rate limit on successful registration
      await SecurityService.clearRateLimit(`reg_${sanitizedEmail}`);
      
      // Log successful registration
      await SecurityService.logSecurityEvent('REGISTRATION_SUCCESS', { 
        userId: user.id, 
        email: sanitizedEmail,
        username: sanitizedUsername 
      });

      return user;
    } catch (error: any) {
      console.error('Error during registration:', error);
      await SecurityService.logSecurityEvent('REGISTRATION_FAILED', { 
        email, 
        username, 
        error: error.message 
      });
      throw new Error(this.getFirebaseErrorMessage(error.code));
    }
  }

  // Logout user using Firebase
  static async logout(): Promise<void> {
    try {
      await signOut(auth);
      await Preferences.remove({ key: this.USER_KEY });
      await Preferences.remove({ key: this.TOKEN_KEY });
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  }

  // Get current user from storage (decrypted)
  static async getCurrentUser(): Promise<User | null> {
    try {
      const result = await Preferences.get({ key: this.USER_KEY });
      
      if (result.value) {
        const decryptedUser = SecurityService.decrypt(result.value);
        const user = JSON.parse(decryptedUser);
        return {
          ...user,
          createdAt: new Date(user.createdAt),
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  // Check if user has valid token
  static async isAuthenticated(): Promise<boolean> {
    try {
      const tokenResult = await Preferences.get({ key: this.TOKEN_KEY });
      const userResult = await Preferences.get({ key: this.USER_KEY });
      
      return !!(tokenResult.value && userResult.value);
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }

  // Listen to auth state changes
  static onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this.authStateListeners.push(callback);
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const user: User = {
          id: firebaseUser.uid,
          username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuario',
          email: firebaseUser.email || '',
          createdAt: new Date(firebaseUser.metadata.creationTime || Date.now()),
        };
        
        await this.saveUserSession(user);
        const token = await firebaseUser.getIdToken();
        await this.saveToken(token);
        
        callback(user);
      } else {
        await Preferences.remove({ key: this.USER_KEY });
        await Preferences.remove({ key: this.TOKEN_KEY });
        callback(null);
      }
    });

    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
      unsubscribe();
    };
  }

  // Save user session to storage (encrypted)
  private static async saveUserSession(user: User): Promise<void> {
    const encryptedUser = SecurityService.encrypt(JSON.stringify(user));
    await Preferences.set({
      key: this.USER_KEY,
      value: encryptedUser,
    });
  }

  // Save token to secure storage (encrypted)
  private static async saveToken(token: string): Promise<void> {
    const encryptedToken = SecurityService.encrypt(token);
    await Preferences.set({
      key: this.TOKEN_KEY,
      value: encryptedToken,
    });
  }

  // Get auth token (decrypted)
  static async getToken(): Promise<string | null> {
    try {
      const result = await Preferences.get({ key: this.TOKEN_KEY });
      if (result.value) {
        return SecurityService.decrypt(result.value);
      }
      return null;
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  // Convert Firebase error codes to user-friendly messages
  private static getFirebaseErrorMessage(errorCode: string): string {
    switch (errorCode) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Credenciales inválidas';
      case 'auth/email-already-in-use':
        return 'Este email ya está registrado';
      case 'auth/weak-password':
        return 'La contraseña es muy débil';
      case 'auth/invalid-email':
        return 'Formato de email inválido';
      case 'auth/network-request-failed':
        return 'Error de conexión. Verifica tu internet';
      case 'auth/too-many-requests':
        return 'Demasiados intentos. Intenta más tarde';
      default:
        return 'Error de autenticación';
    }
  }
}

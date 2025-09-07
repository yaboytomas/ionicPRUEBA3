import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonInput,
  IonButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonToast,
  IonSpinner,
  IonText,
} from '@ionic/react';
import { personOutline, mailOutline, lockClosedOutline, logInOutline, personAddOutline } from 'ionicons/icons';
import { useAuth } from '../contexts/AuthContext';
import './Auth.css';

const AuthPage: React.FC = () => {
  const [segment, setSegment] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const { login, register } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await login(email, password);
    } catch (error: any) {
      setToastMessage(error.message || 'Error al iniciar sesión');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await register(username, email, password);
    } catch (error: any) {
      setToastMessage(error.message || 'Error al registrarse');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    if (segment === 'login') {
      return email.trim() && password.trim();
    } else {
      return username.trim() && email.trim() && password.trim();
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mi Lista de Tareas</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="auth-content">
        <div className="auth-container">
          <IonCard className="auth-card">
            <IonCardHeader>
              <IonCardTitle className="auth-title">
                <IonIcon icon={personOutline} />
                {segment === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonSegment 
                value={segment} 
                onIonChange={(e) => setSegment(e.detail.value as 'login' | 'register')}
                className="auth-segment"
              >
                <IonSegmentButton value="login">
                  <IonIcon icon={logInOutline} />
                  <IonLabel>Iniciar Sesión</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="register">
                  <IonIcon icon={personAddOutline} />
                  <IonLabel>Registrarse</IonLabel>
                </IonSegmentButton>
              </IonSegment>

              {segment === 'login' ? (
                <form onSubmit={handleLogin} className="auth-form">
                  <IonInput
                    type="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value || '')}
                    placeholder="Email"
                    className="auth-input"
                    required
                  >
                    <IonIcon icon={mailOutline} slot="start" />
                  </IonInput>
                  
                  <IonInput
                    type="password"
                    value={password}
                    onIonInput={(e) => setPassword(e.detail.value || '')}
                    placeholder="Contraseña"
                    className="auth-input"
                    required
                  >
                    <IonIcon icon={lockClosedOutline} slot="start" />
                  </IonInput>

                  <IonButton
                    type="submit"
                    expand="block"
                    fill="solid"
                    disabled={!isFormValid() || loading}
                    className="auth-button"
                  >
                    {loading ? <IonSpinner name="dots" /> : 'Iniciar Sesión'}
                  </IonButton>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="auth-form">
                  <IonInput
                    type="text"
                    value={username}
                    onIonInput={(e) => setUsername(e.detail.value || '')}
                    placeholder="Nombre de usuario"
                    className="auth-input"
                    required
                  >
                    <IonIcon icon={personOutline} slot="start" />
                  </IonInput>

                  <IonInput
                    type="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value || '')}
                    placeholder="Email"
                    className="auth-input"
                    required
                  >
                    <IonIcon icon={mailOutline} slot="start" />
                  </IonInput>
                  
                  <IonInput
                    type="password"
                    value={password}
                    onIonInput={(e) => setPassword(e.detail.value || '')}
                    placeholder="Contraseña"
                    className="auth-input"
                    required
                  >
                    <IonIcon icon={lockClosedOutline} slot="start" />
                  </IonInput>

                  <IonText color="medium" className="password-requirements">
                    <p>La contraseña debe tener al menos 8 caracteres, incluir mayúsculas, minúsculas, números y caracteres especiales.</p>
                  </IonText>

                  <IonButton
                    type="submit"
                    expand="block"
                    fill="solid"
                    disabled={!isFormValid() || loading}
                    className="auth-button"
                  >
                    {loading ? <IonSpinner name="dots" /> : 'Registrarse'}
                  </IonButton>
                </form>
              )}
            </IonCardContent>
          </IonCard>
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="bottom"
          color="danger"
        />
      </IonContent>
    </IonPage>
  );
};

export default AuthPage;

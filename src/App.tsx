import { useEffect, useState } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import { fetchAuthSession } from 'aws-amplify/auth';
import '@aws-amplify/ui-react/styles.css';

function PanelPrincipal({ signOut, user }: { signOut?: () => void; user?: any }) {
  const [rol, setRol] = useState<string>('Cargando...');
  const [empresa, setEmpresa] = useState<string>('Sin asignar');

  useEffect(() => {
    async function obtenerDatosUsuario() {
      try {
        const session = await fetchAuthSession();
        const grupos = (session.tokens?.accessToken?.payload['cognito:groups'] as string[]) || [];
        const empresaId = (session.tokens?.idToken?.payload['custom:empresaId'] as string) || 'Global';
        
        setRol(grupos.length > 0 ? grupos[0] : 'Empleados');
        setEmpresa(empresaId);
      } catch (error) {
        console.error('Error al leer sesión:', error);
      }
    }
    obtenerDatosUsuario();
  }, []);

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Sistema de Control de Asistencia</h2>
          <span style={{ fontSize: '14px', color: '#475569' }}>
            Rol: <strong>{rol}</strong> | Empresa: <strong>{empresa}</strong>
          </span>
        </div>
        <button 
          onClick={signOut}
          style={{ padding: '8px 16px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          Cerrar Sesión ({user?.signInDetails?.loginId})
        </button>
      </header>

      <main style={{ marginTop: '24px' }}>
        {rol === 'Empleados' && (
          <div style={{ padding: '20px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
            <h3>Panel de Empleado</h3>
            <p>Registra tu entrada y salida de jornada laboral.</p>
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
              <button style={{ padding: '12px 24px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' }}>
                Registrar Entrada
              </button>
              <button style={{ padding: '12px 24px', backgroundColor: '#ea580c', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' }}>
                Registrar Salida
              </button>
            </div>
          </div>
        )}

        {rol === 'Contadores' && (
          <div style={{ padding: '20px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
            <h3>Panel de Contador ({empresa})</h3>
            <p>Gestión de altas/bajas de personal, consulta de horas y generación de reportes.</p>
          </div>
        )}

        {rol === 'AuditorGobierno' && (
          <div style={{ padding: '20px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
            <h3>Panel de Auditoría Gubernamental</h3>
            <p>Verificación de cumplimiento y consulta de registros de las 5 empresas (Solo lectura).</p>
          </div>
        )}

        {rol === 'Administradores' && (
          <div style={{ padding: '20px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
            <h3>Panel de Administración Global</h3>
            <p>Control total de las 5 empresas, contadores, auditores y empleados.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Authenticator hideSignUp={true}>
      {({ signOut, user }) => <PanelPrincipal signOut={signOut} user={user} />}
    </Authenticator>
  );
}

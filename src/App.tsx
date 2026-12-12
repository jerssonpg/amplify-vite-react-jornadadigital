import { useEffect, useState } from 'react';
import { Authenticator, Button, Card, Flex, Heading, Text, View } from '@aws-amplify/ui-react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../amplify/data/resource';
import { PanelGestion } from './PanelGestion';
import '@aws-amplify/ui-react/styles.css';

const client = generateClient<Schema>();

function PanelPrincipal({
  signOut,
  user,
}: {
  signOut?: () => void;
  user?: { signInDetails?: { loginId?: string } };
}) {
  const [rol, setRol] = useState<string>('Cargando...');
  const [empresaUsuario, setEmpresaUsuario] = useState<string>('empresa_1');
  const [empresaFiltro, setEmpresaFiltro] = useState<string>('empresa_1');
  const [mensaje, setMensaje] = useState<string>('');

  const [empleados, setEmpleados] = useState<Schema['Empleado']['type'][]>([]);
  const [asistencias, setAsistencias] = useState<Schema['Asistencia']['type'][]>([]);

  const [nuevoCorreo, setNuevoCorreo] = useState('');
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoPuesto, setNuevoPuesto] = useState('');

  const correoActual = user?.signInDetails?.loginId || '';

  useEffect(() => {
    async function iniciarSesion() {
      const session = await fetchAuthSession();
      const grupos = (session.tokens?.accessToken?.payload['cognito:groups'] as string[]) || [];
      const empId = (session.tokens?.idToken?.payload['custom:empresaId'] as string) || 'empresa_1';
      setRol(grupos.length > 0 ? grupos[0] : 'Empleados');
      setEmpresaUsuario(empId);
      setEmpresaFiltro(empId);
    }
    iniciarSesion();
  }, []);

  useEffect(() => {
    if (rol !== 'Cargando...') cargarDatos();
  }, [rol, empresaFiltro]);

  async function cargarDatos() {
    const esGlobal = rol === 'AuditorGobierno' || rol === 'Administradores';
    const empObjetivo = esGlobal ? empresaFiltro : empresaUsuario;
    const filtro = esGlobal && empObjetivo === 'TODAS' ? undefined : { empresaId: { eq: empObjetivo } };

    const [resEmp, resAsis] = await Promise.all([
      client.models.Empleado.list({ filter: filtro }),
      client.models.Asistencia.list({ filter: filtro }),
    ]);

    setEmpleados(resEmp.data);
    setAsistencias([...resAsis.data].sort((a, b) => new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime()));
  }

  async function registrarMarca(tipo: 'ENTRADA' | 'SALIDA') {
    const ahora = new Date().toISOString();
    await client.models.Asistencia.create({
      empresaId: empresaUsuario,
      empleadoCorreo: correoActual,
      empleadoNombre: correoActual.split('@')[0],
      tipo,
      fechaHora: ahora,
    });
    setMensaje(`✅ ${tipo} registrada a las ${new Date(ahora).toLocaleTimeString()}`);
    cargarDatos();
  }

  async function agregarEmpleado(e: React.FormEvent) {
    e.preventDefault();
    const empDestino = rol === 'Administradores' ? empresaFiltro : empresaUsuario;
    if (empDestino === 'TODAS') return alert('Selecciona una empresa específica primero.');
    await client.models.Empleado.create({
      empresaId: empDestino,
      correo: nuevoCorreo,
      nombreCompleto: nuevoNombre,
      puesto: nuevoPuesto || 'General',
      activo: true,
    });
    setNuevoCorreo('');
    setNuevoNombre('');
    setNuevoPuesto('');
    setMensaje('✅ Empleado dado de alta.');
    cargarDatos();
  }

  async function alternarEstadoEmpleado(emp: Schema['Empleado']['type']) {
    await client.models.Empleado.update({ id: emp.id, activo: !emp.activo });
    setMensaje(`✅ Estado actualizado para ${emp.nombreCompleto}`);
    cargarDatos();
  }

  return (
    <View padding="24px" maxWidth="1100px" margin="0 auto">
      <Flex justifyContent="space-between" alignItems="center" wrap="wrap" paddingBottom="16px" style={{ borderBottom: '2px solid #cbd5e1' }}>
        <View>
          <Heading level={3}>Jornada Digital — Control de Asistencia</Heading>
          <Text fontSize="14px">
            Usuario: <strong>{correoActual}</strong> | Rol: <strong>{rol}</strong> | Empresa: <strong>{empresaUsuario}</strong>
          </Text>
        </View>
        <Button variation="destructive" onClick={signOut}>Cerrar Sesión</Button>
      </Flex>

      {mensaje && <Card variation="outlined" marginTop="16px"><Text>{mensaje}</Text></Card>}

      {rol === 'Empleados' ? (
        <View marginTop="24px">
          <Card variation="outlined" textAlign="center" padding="24px">
            <Heading level={4}>Registro de Jornada ({empresaUsuario})</Heading>
            <Flex justifyContent="center" gap="20px" marginTop="16px">
              <Button variation="primary" size="large" onClick={() => registrarMarca('ENTRADA')}>Registrar Entrada</Button>
              <Button variation="warning" size="large" onClick={() => registrarMarca('SALIDA')}>Registrar Salida</Button>
            </Flex>
          </Card>
          <Heading level={5} marginTop="24px" marginBottom="8px">Mis Registros</Heading>
          <Flex direction="column" gap="8px">
            {asistencias.filter((a) => a.empleadoCorreo === correoActual).map((item) => (
              <Card key={item.id} variation="outlined" padding="12px">
                <Flex justifyContent="space-between">
                  <Text fontWeight="bold">{item.tipo}</Text>
                  <Text>{new Date(item.fechaHora).toLocaleString()}</Text>
                </Flex>
              </Card>
            ))}
          </Flex>
        </View>
      ) : (
        <PanelGestion
          rol={rol}
          empresaFiltro={empresaFiltro}
          setEmpresaFiltro={setEmpresaFiltro}
          empleados={empleados}
          asistencias={asistencias}
          nuevoNombre={nuevoNombre}
          setNuevoNombre={setNuevoNombre}
          nuevoCorreo={nuevoCorreo}
          setNuevoCorreo={setNuevoCorreo}
          nuevoPuesto={nuevoPuesto}
          setNuevoPuesto={setNuevoPuesto}
          agregarEmpleado={agregarEmpleado}
          alternarEstadoEmpleado={alternarEstadoEmpleado}
        />
      )}
    </View>
  );
}

export default function App() {
  return (
    <Authenticator hideSignUp={true}>
      {({ signOut, user }) => <PanelPrincipal signOut={signOut} user={user} />}
    </Authenticator>
  );
}

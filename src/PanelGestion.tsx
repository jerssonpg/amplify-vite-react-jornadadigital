import { Button, Card, Flex, Heading, SelectField, Text, TextField, View } from '@aws-amplify/ui-react';
import type { Schema } from '../amplify/data/resource';

const EMPRESAS_LISTA = [
  { id: 'empresa_1', nombre: 'Empresa 1' },
  { id: 'empresa_2', nombre: 'Empresa 2' },
  { id: 'empresa_3', nombre: 'Empresa 3' },
  { id: 'empresa_4', nombre: 'Empresa 4' },
  { id: 'empresa_5', nombre: 'Empresa 5' },
];

function descargarCSV(datos: Record<string, unknown>[], nombreArchivo: string) {
  if (!datos.length) {
    alert('No hay registros para exportar.');
    return;
  }
  const encabezados = Object.keys(datos[0]).filter((k) => !['createdAt', 'updatedAt'].includes(k));
  const filas = datos.map((row) =>
    encabezados.map((field) => JSON.stringify(row[field] ?? '')).join(',')
  );
  const csv = [encabezados.join(','), ...filas].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${nombreArchivo}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface Props {
  rol: string;
  empresaFiltro: string;
  setEmpresaFiltro: (val: string) => void;
  empleados: Schema['Empleado']['type'][];
  asistencias: Schema['Asistencia']['type'][];
  nuevoNombre: string;
  setNuevoNombre: (val: string) => void;
  nuevoCorreo: string;
  setNuevoCorreo: (val: string) => void;
  nuevoPuesto: string;
  setNuevoPuesto: (val: string) => void;
  agregarEmpleado: (e: React.FormEvent) => void;
  alternarEstadoEmpleado: (emp: Schema['Empleado']['type']) => void;
}

export function PanelGestion({
  rol,
  empresaFiltro,
  setEmpresaFiltro,
  empleados,
  asistencias,
  nuevoNombre,
  setNuevoNombre,
  nuevoCorreo,
  setNuevoCorreo,
  nuevoPuesto,
  setNuevoPuesto,
  agregarEmpleado,
  alternarEstadoEmpleado,
}: Props) {
  const esSoloLectura = rol === 'AuditorGobierno';
  const puedeGestionar = rol === 'Contadores' || rol === 'Administradores';

  return (
    <View marginTop="24px">
      {(esSoloLectura || rol === 'Administradores') && (
        <Card variation="outlined" marginBottom="20px">
          <SelectField
            label="Seleccionar Empresa a Consultar"
            value={empresaFiltro}
            onChange={(e) => setEmpresaFiltro(e.target.value)}
          >
            <option value="TODAS">Todas las Empresas (Global)</option>
            {EMPRESAS_LISTA.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.nombre} ({emp.id})
              </option>
            ))}
          </SelectField>
        </Card>
      )}

      {puedeGestionar && (
        <Card variation="outlined" marginBottom="24px">
          <Heading level={5} marginBottom="12px">Dar de Alta Nuevo Empleado</Heading>
          <form onSubmit={agregarEmpleado}>
            <Flex gap="12px" wrap="wrap" alignItems="flex-end">
              <TextField
                label="Nombre completo"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                required
              />
              <TextField
                label="Correo electrónico"
                type="email"
                value={nuevoCorreo}
                onChange={(e) => setNuevoCorreo(e.target.value)}
                required
              />
              <TextField
                label="Puesto"
                value={nuevoPuesto}
                onChange={(e) => setNuevoPuesto(e.target.value)}
              />
              <Button type="submit" variation="primary">+ Registrar Alta</Button>
            </Flex>
          </form>
        </Card>
      )}

      <Flex justifyContent="space-between" alignItems="center" marginBottom="12px">
        <Heading level={5}>Catálogo de Empleados ({empleados.length})</Heading>
        <Button
          size="small"
          onClick={() => descargarCSV(empleados as unknown as Record<string, unknown>[], `empleados_${empresaFiltro}`)}
        >
          Exportar Empleados CSV
        </Button>
      </Flex>

      <Flex direction="column" gap="8px" marginBottom="32px">
        {empleados.map((emp) => (
          <Card key={emp.id} variation="outlined" padding="12px">
            <Flex justifyContent="space-between" alignItems="center" wrap="wrap" gap="8px">
              <Text>
                <strong>{emp.empresaId}</strong> | {emp.nombreCompleto} ({emp.correo}) — {emp.puesto}
              </Text>
              <Flex alignItems="center" gap="12px">
                <Text fontWeight="bold" color={emp.activo ? 'green' : 'red'}>
                  {emp.activo ? 'Activo' : 'Baja'}
                </Text>
                {puedeGestionar && (
                  <Button size="small" onClick={() => alternarEstadoEmpleado(emp)}>
                    {emp.activo ? 'Dar de Baja' : 'Reactivar'}
                  </Button>
                )}
              </Flex>
            </Flex>
          </Card>
        ))}
      </Flex>

      <Flex justifyContent="space-between" alignItems="center" marginBottom="12px">
        <Heading level={5}>Registro de Horas Trabajadas ({asistencias.length})</Heading>
        <Button
          size="small"
          onClick={() => descargarCSV(asistencias as unknown as Record<string, unknown>[], `reporte_horas_${empresaFiltro}`)}
        >
          Exportar Reporte Horas CSV
        </Button>
      </Flex>

      <Flex direction="column" gap="8px">
        {asistencias.map((reg) => (
          <Card key={reg.id} variation="outlined" padding="12px">
            <Flex justifyContent="space-between" wrap="wrap">
              <Text><strong>{reg.empresaId}</strong> | {reg.empleadoCorreo} — <strong>{reg.tipo}</strong></Text>
              <Text>{new Date(reg.fechaHora).toLocaleString()}</Text>
            </Flex>
          </Card>
        ))}
      </Flex>
    </View>
  );
}

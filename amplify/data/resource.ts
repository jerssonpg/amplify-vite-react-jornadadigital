import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  // 1. Catálogo de las 5 Empresas
  Empresa: a
    .model({
      nombre: a.string().required(),
      rfc: a.string(),
      activa: a.boolean().default(true),
    })
    .authorization((allow) => [
      allow.groups(['Administradores']).to(['create', 'read', 'update', 'delete']),
      allow.groups(['AuditorGobierno', 'Contadores', 'Empleados']).to(['read']),
    ]),

  // 2. Catálogo de Empleados (Altas y Bajas por Contador y Admin)
  Empleado: a
    .model({
      empresaId: a.string().required(),
      correo: a.string().required(),
      nombreCompleto: a.string().required(),
      puesto: a.string(),
      activo: a.boolean().default(true), // Para bajas lógicas sin borrar historial
    })
    .authorization((allow) => [
      allow.groups(['Administradores']).to(['create', 'read', 'update', 'delete']),
      allow.groups(['Contadores']).to(['create', 'read', 'update']), // Dan de alta y baja (activo: false)
      allow.groups(['AuditorGobierno']).to(['read']), // Solo lectura
      allow.owner().to(['read']), // El empleado puede leer su propio perfil
    ]),

  // 3. Registro de Entradas y Salidas (Inmutable para auditoría)
  Asistencia: a
    .model({
      empresaId: a.string().required(),
      empleadoCorreo: a.string().required(),
      empleadoNombre: a.string().required(),
      tipo: a.enum(['ENTRADA', 'SALIDA']),
      fechaHora: a.datetime().required(),
    })
    .authorization((allow) => [
      allow.groups(['Empleados']).to(['create']), // Solo registran entrada/salida (no editan ni borran)
      allow.groups(['Contadores', 'AuditorGobierno']).to(['read']), // Solo lectura para reportes y auditoría
      allow.groups(['Administradores']).to(['create', 'read', 'update', 'delete']),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});

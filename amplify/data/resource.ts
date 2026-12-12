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

  // 2. Catálogo de Empleados
  Empleado: a
    .model({
      empresaId: a.string().required(),
      correo: a.string().required(),
      nombreCompleto: a.string().required(),
      puesto: a.string(),
      activo: a.boolean().default(true),
    })
    .authorization((allow) => [
      allow.groups(['Administradores']).to(['create', 'read', 'update', 'delete']),
      allow.groups(['Contadores']).to(['create', 'read', 'update']),
      allow.groups(['AuditorGobierno', 'Empleados']).to(['read']),
    ]),

  // 3. Registro de Entradas y Salidas
  Asistencia: a
    .model({
      empresaId: a.string().required(),
      empleadoCorreo: a.string().required(),
      empleadoNombre: a.string().required(),
      tipo: a.enum(['ENTRADA', 'SALIDA']),
      fechaHora: a.datetime().required(),
    })
    .authorization((allow) => [
      allow.groups(['Empleados']).to(['create', 'read']),
      allow.groups(['Contadores', 'AuditorGobierno']).to(['read']),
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

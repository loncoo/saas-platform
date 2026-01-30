import KcAdminClient from '@keycloak/keycloak-admin-client';
import { RequiredActionAlias } from '@keycloak/keycloak-admin-client/lib/defs/requiredActionProviderRepresentation';

async function main() {
  const baseUrl = process.env.KEYCLOAK_AUTH_SERVER_URL || 'http://localhost:8080';
  const realmName = process.env.KEYCLOAK_REALM || 'saas-realm';
  const clientId = process.env.KEYCLOAK_CLIENT_ID || 'saas-backend';
  
  console.log(`Connecting to Keycloak at ${baseUrl}...`);

  const kcAdminClient = new KcAdminClient({
    baseUrl,
    realmName: 'master',
  });

  try {
    // Authenticate as Admin (Default for dev container)
    await kcAdminClient.auth({
      username: process.env.KEYCLOAK_ADMIN || 'admin',
      password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
      grantType: 'password',
      clientId: 'admin-cli',
    });

    console.log('Authenticated as Admin.');

    // 1. Create Realm if not exists
    // realms.find() returns RealmRepresentation[], we need to filter manually or just try to create and catch error
    const realms = await kcAdminClient.realms.find();
    const existingRealm = realms.find(r => r.realm === realmName);
    
    if (!existingRealm) {
      console.log(`Creating realm '${realmName}'...`);
      await kcAdminClient.realms.create({
        realm: realmName,
        enabled: true,
        registrationAllowed: true,
      });
    } else {
      console.log(`Realm '${realmName}' already exists.`);
    }

    // Switch to the target realm
    kcAdminClient.setConfig({ realmName });

    // 2. Create Client
    const clients = await kcAdminClient.clients.find({ clientId });
    let clientUniqueId: string;

    if (clients.length === 0) {
      console.log(`Creating client '${clientId}'...`);
      const createdClient = await kcAdminClient.clients.create({
        clientId,
        enabled: true,
        standardFlowEnabled: true,
        directAccessGrantsEnabled: true,
        serviceAccountsEnabled: true,
        authorizationServicesEnabled: true,
        publicClient: false,
        clientAuthenticatorType: 'client-secret',
        redirectUris: ['http://localhost:3000/*'], // Adjust for prod
        webOrigins: ['*'], // Adjust for prod
      });
      clientUniqueId = createdClient.id;
    } else {
      console.log(`Client '${clientId}' already exists.`);
      clientUniqueId = clients[0].id;
    }
    
    // 3. Create Realm Roles
    const roles = ['admin', 'user', 'tenant_admin'];
    for (const roleName of roles) {
      const existingRole = await kcAdminClient.roles.findOneByName({ name: roleName });
      if (!existingRole) {
        console.log(`Creating role '${roleName}'...`);
        await kcAdminClient.roles.create({
          name: roleName,
          description: `Role for ${roleName}`,
        });
      }
    }

    // 4. Create a test user
    const testUsername = 'testuser';
    const users = await kcAdminClient.users.find({ username: testUsername });
    if (users.length === 0) {
        console.log(`Creating test user '${testUsername}'...`);
        const user = await kcAdminClient.users.create({
            username: testUsername,
            email: 'test@example.com',
            enabled: true,
            emailVerified: true,
            credentials: [{
                type: 'password',
                value: 'password',
                temporary: false
            }]
        });
        
        // Assign 'user' role
        const userRole = await kcAdminClient.roles.findOneByName({ name: 'user' });
        if (userRole && user.id) {
             await kcAdminClient.users.addRealmRoleMappings({
                id: user.id,
                roles: [{
                    id: userRole.id!,
                    name: userRole.name!,
                }]
             });
        }
    }

    // 5. Create Admin User (matching Prisma Seed)
    const adminUsername = 'admin';
    const adminUsers = await kcAdminClient.users.find({ username: adminUsername });
    if (adminUsers.length === 0) {
        console.log(`Creating admin user '${adminUsername}'...`);
        const adminUser = await kcAdminClient.users.create({
            username: adminUsername,
            email: 'admin@demo.com',
            enabled: true,
            emailVerified: true,
            credentials: [{
                type: 'password',
                value: 'password123',
                temporary: false
            }]
        });
        
        // Assign 'admin' and 'tenant_admin' roles
        const adminRole = await kcAdminClient.roles.findOneByName({ name: 'admin' });
        const tenantAdminRole = await kcAdminClient.roles.findOneByName({ name: 'tenant_admin' });
        
        const rolesToAdd = [];
        if (adminRole) rolesToAdd.push({ id: adminRole.id!, name: adminRole.name! });
        if (tenantAdminRole) rolesToAdd.push({ id: tenantAdminRole.id!, name: tenantAdminRole.name! });

        if (rolesToAdd.length > 0 && adminUser.id) {
             await kcAdminClient.users.addRealmRoleMappings({
                id: adminUser.id,
                roles: rolesToAdd
             });
        }
    }

    console.log('Keycloak configuration completed successfully.');

  } catch (error) {
    console.error('Error configuring Keycloak:', error);
    process.exit(1);
  }
}

main();

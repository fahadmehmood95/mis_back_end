const { execSync } = require('child_process');

const migrationName = process.env.npm_config_name;

if (!migrationName) {
  console.error(
    '❌ Please provide a migration name like: npm run migration:generate --name=createUsersTable',
  );
  process.exit(1);
}

const command = `npx typeorm migration:generate ./src/migrations/${migrationName} -d src/data-source.ts`;
console.log(`🔧 Running: ${command}`);

execSync(command, { stdio: 'inherit' });

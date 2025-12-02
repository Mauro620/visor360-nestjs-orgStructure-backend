import AppDataSource from './typeorm.config';
import { seedUnits } from './seeds/seed-units';

async function main() {
    try {
        console.log('Initializing datasource...');
        await AppDataSource.initialize();
        console.log('Datasource initialized.');

        await seedUnits();

        console.log('Done. Closing datasource.');
        await AppDataSource.destroy();
    } catch (err) {
        console.error('Seeding failed', err);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

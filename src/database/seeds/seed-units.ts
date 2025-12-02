import AppDataSource from '../typeorm.config';
import { AdministrativeUnit } from '../../entities/administrative-unit.entity';
import { UnitValidity } from '../../entities/unit-validity.entity';

function slugify(name: string) {
    return name
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 10);
}

export async function seedUnits() {
    const unitRepo = AppDataSource.getRepository(AdministrativeUnit);
    const validityRepo = AppDataSource.getRepository(UnitValidity);

    // Clean tables (use TRUNCATE ... CASCADE to avoid FK constraints from other tables)
    console.log('Clearing existing unit_validity and administrative_units tables (CASCADE)...');
    await AppDataSource.query('TRUNCATE TABLE "orgstructure"."administrative_units" CASCADE');
    await AppDataSource.query('TRUNCATE TABLE "orgstructure"."unit_validity" CASCADE');

    // Main top-level units (type_id === 1 in provided PHP list)
    const mainUnits = [
        'ALCALDÍA',
        'GERENCIA DE CORREGIEMIENTOS',
        'GERENCIA DE DIVERSIDADES SEXUALES E IDENTIDADES DE GENERO',
        'GERENCIA DE PROYECTOS ESTRATÉGICOS',
        'GERENCIA DEL CENTRO Y TERRITORIOS ESTRATÉGICOS',
        'GERENCIA ETNICA',
        'DEPARTAMENTO ADMINISTRATIVO DE GESTIÓN DEL RIESGO DE DESASTRES',
        'DEPARTAMENTO ADMINISTRATIVO DE PLANEACIÓN',
        'SECRETARÍA DE COMUNICACIONES',
        'SECRETARÍA DE CULTURA CIUDADANA',
        'SECRETARÍA DE DESARROLLO ECONOMICO',
        'SECRETARIA DE EDUCACIÓN',
        'SECRETARÍA DE EVALUACIÓN Y CONTROL',
        'SECRETARÍA DE GESTIÓN HUMANA Y SERVICIO A LA CIUDADANIA',
        'SECRETARÍA DE GESTIÓN Y CONTROL TERRITORIAL',
        'SECRETARÍA DE GOBIERNO Y GESTIÓN DEL GABINETE',
        'SECRETARÍA DE HACIENDA',
        'SECRETARÍA DE INCLUSIÓN SOCIAL Y FAMILIA',
        'SECRETARÍA DE INFRAESTRUCTURA FISICA',
        'SECRETARÍA DE INNOVACIÓN DIGITAL',
        'SECRETARÍA DE LA JUVENTUD',
        'SECRETARÍA DE LAS MUJERES',
        'SECRETARÍA DE MOVILIDAD',
        'SECRETARÍA DE PARTICIPACIÓN CIUDADANA',
        'SECRETARÍA DE PAZ Y DERECHOS HUMANOS',
        'SECRETARÍA DE SALUD',
        'SECRETARÍA DE SEGURIDAD Y CONVIVENCIA',
        'SECRETARÍA DE SUMINISTROS Y SERVICIOS',
        'SECRETARÍA DE TURISMO Y ENTRETENIMIENTO',
        'SECRETARÍA DEL MEDIO AMBIENTE',
        'SECRETARÍA GENERAL',
        'SECRETARÍA PRIVADA',
        'UNIDAD ADMINISTRATIVA ESPECIAL BUEN COMIENZO',
    ];

    // Subsecretarias list with dependency_id referencing index of mainUnits (1-based)
    const subsecretarias = [
        { name: 'ALCALDÍA', dependency_id: 1 },
        { name: 'GERENCIA DE CORREGIEMIENTOS', dependency_id: 2 },
        { name: 'GERENCIA DE DIVERSIDADES SEXUALES E IDENTIDADES DE GENERO', dependency_id: 3 },
        { name: 'GERENCIA DE PROYECTOS ESTRATÉGICOS', dependency_id: 4 },
        { name: 'GERENCIA DEL CENTRO Y TERRITORIOS ESTRATÉGICOS', dependency_id: 5 },
        { name: 'GERENCIA ETNICA', dependency_id: 6 },
        { name: 'DEPARTAMENTO ADMINISTRATIVO DE GERSTION DEL RIESGO DE DESASTRES', dependency_id: 7 },
        { name: 'SUBDIRECCIÓN DE CONOCIMIENTO Y GESTIÓN DEL RIESGO', dependency_id: 7 },
        { name: 'SUBDIRECCIÓN DE MANEJO DE DESASTRES', dependency_id: 7 },
        { name: 'DEPARTAMENTO ADMINISTRATIVO DE PLANEACIÓN', dependency_id: 8 },
        { name: 'SUBDIRECCIÓN DE PLANEACIÓN SOCIAL Y ECONOMICA', dependency_id: 8 },
        { name: 'SUBDIRECCIÓN DE PLANEACIÓN TERRITORIAL Y ESTRATÉGICA DE CIUDAD', dependency_id: 8 },
        { name: 'SUBDIRECCIÓN DE PROSPECTIVA, INFORMACIÓN Y EVALUACIÓN ESTRATÉGICA', dependency_id: 8 },
        { name: 'SECRETARÍA DE COMUNICACIONES', dependency_id: 9 },
        { name: 'SUBSECRETARÍA DE COMUNICACIÓN ESTRATÉGICA', dependency_id: 9 },
        { name: 'SECRETARÍA DE CULTURA CIUDADANA', dependency_id: 10 },
        { name: 'SUBSECRETARÍA DE ARTE Y CULTURA', dependency_id: 10 },
        { name: 'SUBSECRETARÍA DE BIBLIOTECAS, LECTURA Y PATRIMONIO ', dependency_id: 10 },
        { name: 'SUBSECRETARÍA DE CIUDADANIA CULTURAL', dependency_id: 10 },
        { name: 'SECRETARÍA DE DESARROLLO ECONOMICO', dependency_id: 11 },
        { name: 'SUBSECRETARÍA DE CREACIÓN Y FORTALECIMIENTO EMPRESARIAL', dependency_id: 11 },
        { name: 'SUBSECRETARÍA DE DESARROLLO RURAL', dependency_id: 11 },
        { name: 'SECRETARÍA DE EDUCACIÓN', dependency_id: 12 },
        { name: 'SUBSECRETARÍA ADMINISTRATIVA Y FINANCIERA DE EDUCACIÓN', dependency_id: 12 },
        { name: 'SUBSECRETARÍA DE PLANEACIÓN EDUCATIVA', dependency_id: 12 },
        { name: 'SUBSECRETARÍA DE PRESTACIÓN DEL SERVICIO EDUCATIVO', dependency_id: 12 },
        { name: 'UNIDAD ADMINISTRATIVA ESPECIAL BUEN COMIENZO', dependency_id: 12 },
        { name: 'SECRETARÍA DE EVALUACIÓN Y CONTROL', dependency_id: 13 },
        { name: 'SUBSECRETARÍA DE ASESORÍA Y ACOMPAÑAMIENTO', dependency_id: 13 },
        { name: 'SUBSECRETARÍA DE EVALUACIÓN Y SEGUIMIENTO', dependency_id: 13 },
        { name: 'SECRETARÍA DE GESTIÓN HUMANA Y SERVICIO A LA CIUDADANIA', dependency_id: 14 },
        { name: 'DIRECCIÓN DE CONTROL DISCIPLINARIO INTERNO', dependency_id: 14 },
        { name: 'SUBSECRETARÍA DE DESAROOLLO INSTITUCIONAL', dependency_id: 14 },
        { name: 'SUBSECRETARÍA DE GESTIÓN HUMANA', dependency_id: 14 },
        { name: 'SUBSECRETARÍA DE SERVICIO A LA CIUDADANIA', dependency_id: 14 },
        { name: 'SECRETARÍA DE GESTIÓN Y CONTROL TERRITORIAL', dependency_id: 15 },
        { name: 'SUBSECRETARÍA DE CATASTRO', dependency_id: 15 },
        { name: 'SUBSECRETARÍA DE CONTROL URBANISTICO', dependency_id: 15 },
        { name: 'SUBSECRETARÍA DE SERVICIOS PUBLICOS', dependency_id: 15 },
        { name: 'SECRETARÍA DE GOBIERNO Y GERSTIÓN DEL GABINETE', dependency_id: 16 },
        { name: 'SECRETARÍA DE HACIENDA', dependency_id: 17 },
        { name: 'SUBSECRETARÍA DE INGRESOS', dependency_id: 17 },
        { name: 'SUBSECRETARÍA DE PRESUPUESTO Y GESTIÓN FINANCIERA', dependency_id: 17 },
        { name: 'SUBSECRETARÍA DE TESORERIA', dependency_id: 17 },
        { name: 'SECRETARÍA DE INCLUSIÓN SOCIAL Y FAMILIA', dependency_id: 18 },
        { name: 'SUBSECRETARÍA DE GRUPOS POBLACIONALES', dependency_id: 18 },
        { name: 'SUBSECRETARÍA TÉCNICA DE INCLUSIÓN SOCIAL', dependency_id: 18 },
        { name: 'SECRETARÍA DE INFRAESTRUCTURA FISICA', dependency_id: 19 },
        { name: 'SUBSECRETARÍA CONSTRUCCIÓN Y MANTENIMIENTO DE LA INFRAESTRUCTURA FISICA', dependency_id: 19 },
        { name: 'SUBSECRETARÍA PLANEACIÓN DE LA INFRAESTRUCTURA FISICA', dependency_id: 19 },
        { name: 'SECRETARÍA DE INNOVACIÓN DIGITAL', dependency_id: 20 },
        { name: 'SUBSECRETARÍA DE CIUDAD INTELIGENTE', dependency_id: 20 },
        { name: 'SUBSECRETARÍA DE SERVICIOS DE TECNOLOGIAS DE LA INFORMACIÓN', dependency_id: 20 },
        { name: 'SECRETARÍA DE LA JUVENTUD', dependency_id: 21 },
        { name: 'SECRETARÍA DE LAS MUJERES', dependency_id: 22 },
        { name: 'SUBSECRETARÍA DE DERECHOS', dependency_id: 22 },
        { name: 'SUBSECRETARÍA DE TRANSVERSALIZACIÓN', dependency_id: 22 },
        { name: 'SECRETARÍA DE MOVILIDAD', dependency_id: 23 },
        { name: 'GERENCIA DE MOVILIDAD HUMANA', dependency_id: 23 },
        { name: 'SUBSECRETARÍA DE SEGURIDAD VIAL Y CONTROL', dependency_id: 23 },
        { name: 'SUBSECRETARÍA LEGAL', dependency_id: 23 },
        { name: 'SUBSECRETARÍA TECNICA', dependency_id: 23 },
        { name: 'SECRETARÍA DE PARTICIPACIÓN CIUDADANA', dependency_id: 24 },
        { name: 'SUBSECRETARÍA DE FORMACIÓN Y PARTICIPACIÓN CIUDADANA', dependency_id: 24 },
        { name: 'SUBSECRETARÍA DE ORGANIZACIÓN SOCIAL', dependency_id: 24 },
        { name: 'SUBSECRETARÍA DE PLANEACION LOCAL Y PRESUPUESTO PARTICIPATIVO', dependency_id: 24 },
        { name: 'SECRETARÍA DE PAZ Y DERECHOS HUMANOS', dependency_id: 25 },
        { name: 'SUBSECRETARÍA DE DERECHOS HUMANOS Y CONSTRUCCIÓN DE PAZ CIUDADANA', dependency_id: 25 },
        { name: 'SUBSECRETARÍA DE JUSTICIA TRANSICIONAL Y RESTAURATIVA', dependency_id: 25 },
        { name: 'SECRETARÍA DE SALUD', dependency_id: 26 },
        { name: 'SUBSECRETARÍA ADMINISTRATIVA Y FINANCIERA DE SALUD', dependency_id: 26 },
        { name: 'SUBSECRETARÍA DE GESTIÓN DE SERVICIOS DE SALUD ', dependency_id: 26 },
        { name: 'SUBSECRETARÍA DE SALUD PUBLICA', dependency_id: 26 },
        { name: 'SECRETARÍA DE SEGURIDAD Y CONVIVENCIA', dependency_id: 27 },
        { name: 'SUBSECRETARÍA DE ESPACIO PUBLICO', dependency_id: 27 },
        { name: 'SUBSECRETARÍA DE GOBIERNO LOCAL Y CONVIVENCIA', dependency_id: 27 },
        { name: 'SUBSECRETARÍA OPERATIVA DE LA SEGURIDAD', dependency_id: 27 },
        { name: 'SUBSECRETARÍA PLANEACIÓN DE LA SEGURIDAD', dependency_id: 27 },
        { name: 'SECRETARÍA DE SUMINISTROS Y SERVICIOS', dependency_id: 28 },
        { name: 'SUBSECRETARÍA DE GESTIÓN DE BIENES', dependency_id: 28 },
        { name: 'SUBSECRETARÍA DE PLANEACIÓN Y EVALUACIÓN', dependency_id: 28 },
        { name: 'SUBSECRETARÍA EJECUCION DE LA CONTRATACIÓN', dependency_id: 28 },
        { name: 'SUBSECRETARÍA SELECCIÓN Y GESTIÓN DE PROVEEDORES', dependency_id: 28 },
        { name: 'SECRETARÍA DE TURÍSMO Y ENTRETENIMIENTO', dependency_id: 29 },
        { name: 'SUBSECRETARÍA DE PLANIFICACIÓN, CONTROL Y COMPETITIVIDAD TURPISTICA', dependency_id: 29 },
        { name: 'SUBSECRETARÍA DE PROMOCIÓN TURÍSTICA Y ENTRETENIMIENTO', dependency_id: 29 },
        { name: 'SECRETARÍA DEL MEDIO AMBIENTE', dependency_id: 30 },
        { name: 'SUBSECRETARÍA DE GESTIÓN AMBIENTAL', dependency_id: 30 },
        { name: 'SUBSECRETARÍA DE PROTECCIÓN Y BIENESTAR AMBIENTAL', dependency_id: 30 },
        { name: 'SUBSECRETARÍA DE RECURSOS NATURALES RENOVABLES', dependency_id: 30 },
        { name: 'SECRETARÍA GENERAL', dependency_id: 31 },
        { name: 'SUBSECRETARÍA DE DEFENSA Y PROTECCIÓN DE LO PUBLICO', dependency_id: 31 },
        { name: 'SUBSECRETARÍA DE PREVENCIÓN DEL DAÑO ANTIJURIDICO', dependency_id: 31 },
        { name: 'SECRETARÍA PRIVADA', dependency_id: 32 },
        { name: 'UNIDAD ADMINISTRATIVA ESPECIAL BUEN COMIENZO', dependency_id: 33 },
        { name: 'ACI MEDELLÍN', dependency_id: 34 },
        { name: 'AEROPUERTO OLAYA HERRERA', dependency_id: 35 },
        { name: 'AGENCIA APP', dependency_id: 36 },
        { name: 'ÁREA METROPOLITANA', dependency_id: 37 },
        { name: 'BIBLIOTECA PÚBLICA PILOTO', dependency_id: 38 },
        { name: 'BUREAU', dependency_id: 39 },
        { name: 'COLEGIO MAYOR DE ANTIOQUIA', dependency_id: 40 },
        { name: 'CORPORACIÓN CUENCA VERDE', dependency_id: 41 },
        { name: 'CORPORACIÓN PARQUE ARVÍ', dependency_id: 42 },
        { name: 'EDU', dependency_id: 43 },
        { name: 'EMVARIAS', dependency_id: 44 },
        { name: 'EPM', dependency_id: 45 },
        { name: 'ESU', dependency_id: 46 },
        { name: 'FERROCARRIL DE ANTIOQUIA', dependency_id: 47 },
        { name: 'FONVALMED', dependency_id: 48 },
        { name: 'FUNDACIÓN JARDÍN BOTÁNICO', dependency_id: 49 },
        { name: 'HOSPITAL GENERAL DE MEDELLÍN', dependency_id: 50 },
        { name: 'HOSPITAL INFANTIL CONCEJO DE MEDELLÍN', dependency_id: 51 },
        { name: 'INDER', dependency_id: 52 },
        { name: 'ISVIMED', dependency_id: 53 },
        { name: 'ITM', dependency_id: 54 },
        { name: 'METROMED', dependency_id: 55 },
        { name: 'METROPARQUES', dependency_id: 56 },
        { name: 'METROPLUS', dependency_id: 57 },
        { name: 'METROSALUD', dependency_id: 58 },
        { name: 'MINISTERIO DE CULTURA', dependency_id: 59 },
        { name: 'MUSEO CASA DE LA MEMORIA', dependency_id: 60 },
        { name: 'PARQUE EXPLORA', dependency_id: 61 },
        { name: 'PASCUAL BRAVO', dependency_id: 62 },
        { name: 'PLAZA MAYOR', dependency_id: 63 },
        { name: 'RUTA N', dependency_id: 64 },
        { name: 'SAPIENCIA', dependency_id: 65 },
        { name: 'SAVIA SALUD', dependency_id: 66 },
        { name: 'TELEMEDELLIN', dependency_id: 67 },
        { name: 'TERMINALES', dependency_id: 68 },
        { name: 'SUBDIRECCION DE NUTRICION', dependency_id: 33 },
        { name: 'SUBDIRECCION DE PRESTACION DEL SERVICIO', dependency_id: 33 },
    ];

    console.log('Seeding main units...');
    const mapIndexToId: Record<number, string> = {};
    // helper to infer dependency type id from name
    function inferDependencyTypeId(name: string): number {
        const n = name.toUpperCase();
        if (n.includes('ALCALD')) return 1; // Despacho del Alcalde
        if (n.includes('DEPARTAMENTO')) return 3; // Departamento Administrativo
        if (n.includes('GERENCIA')) return 4; // Gerencia
        if (n.includes('SECRETAR') || n.includes('SECRETARIA')) return 2; // Secretaría
        if (n.includes('SUBSECRETAR') || n.startsWith('SUB')) return 5; // Subsecretaría
        if (n.includes('DIRECCI') || n.includes('DIRECCIÓN') || n.includes('DIRECCION')) return 6; // Dirección técnica
        if (n.includes('EQUIPO')) return 8; // Equipo de trabajo
        if (n.includes('UNIDAD')) return 7; // Unidad
        return 7; // default to Unidad
    }

    for (let i = 0; i < mainUnits.length; i++) {
        const name = mainUnits[i];
        const code = `${slugify(name)}-${String(i + 1).padStart(3, '0')}`;

        const depType = inferDependencyTypeId(name);

        const unit = unitRepo.create({
            code,
            current_name: name,
            parent_unit_id: null,
            dependency_type_id: depType,
            status: 'ACTIVE',
        } as any);

        const saved = await unitRepo.save(unit) as any;
        mapIndexToId[i + 1] = saved.id;

        // create initial validity
        const validity = validityRepo.create({
            unit_id: saved.id,
            valid_name: name,
            start_date: new Date(),
            end_date: null,
            act_admin_source: 'seed',
        });
        await validityRepo.save(validity);
        console.log(`Inserted unit: ${name} (${saved.id}) with dependency_type_id=${depType}`);
    }

    console.log('Seeding subsecretarias (parent-child) ...');
    for (let i = 0; i < subsecretarias.length; i++) {
        const item = subsecretarias[i];
        const parentId = mapIndexToId[item.dependency_id];
        if (!parentId) {
            console.warn(`Skipping subsection '${item.name}' because dependency_id ${item.dependency_id} not found in main units (likely decentralized).`);
            continue;
        }

        // Avoid duplicates
        const exists = await unitRepo.findOne({ where: { current_name: item.name, parent_unit_id: parentId } });
        if (exists) {
            console.log(`Skipping existing subsecretaria: ${item.name}`);
            continue;
        }

        const code = `${slugify(item.name)}-SUB-${String(i + 1).padStart(3, '0')}`;
        const depType = inferDependencyTypeId(item.name);
        const unit = unitRepo.create({
            code,
            current_name: item.name,
            parent_unit_id: parentId,
            dependency_type_id: depType,
            status: 'ACTIVE',
        } as any);
        const saved = await unitRepo.save(unit) as any;

        const validity = validityRepo.create({
            unit_id: (saved as any).id,
            valid_name: item.name,
            start_date: new Date(),
            end_date: null,
            act_admin_source: 'seed',
        });
        await validityRepo.save(validity);
        console.log(`Inserted subsecretaria: ${item.name} (parent ${item.dependency_id}) with dependency_type_id=${depType}`);
    }

    console.log('Seeding complete.');
}

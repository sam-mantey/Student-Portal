
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Ensure the student exists (Using 'smantey' from schema.sql)
    // We assume this user is already in the DB from schema.sql, 
    // but let's upsert just in case or to connect properly.
    // Note: Prisma might not know about the user if we haven't pulled/introspected, 
    // but since we defined the model mapping to 'students', it should work if the table exists.

    // Actually, let's create the Academic Years first
    const ay2024 = await prisma.academicYear.upsert({
        where: { value: '2024' },
        update: {},
        create: { name: '2023-2024', value: '2024' },
    });

    const ay2023 = await prisma.academicYear.upsert({
        where: { value: '2023' },
        update: {},
        create: { name: '2022-2023', value: '2023' },
    });

    console.log('Academic Years created.');

    // 2. Create Semesters
    // 2023-2024 Semesters
    const sem1_2024 = await prisma.semester.create({
        data: { name: 'First Semester', value: '1', academicYearId: ay2024.id },
    });

    const sem2_2024 = await prisma.semester.create({
        data: { name: 'Second Semester', value: '2', academicYearId: ay2024.id },
    });

    console.log('Semesters created.');

    // 3. Create Courses (Computer Engineering - Realistic Data)
    const courses = [
        { code: 'COE 253', name: 'Data Structures and Algorithms', credits: 3 },
        { code: 'COE 257', name: 'Digital Lab II', credits: 2 },
        { code: 'COE 269', name: 'Computer Graphics', credits: 2 },
        { code: 'COE 285', name: 'Linear Electronic Circuits', credits: 3 },
        { code: 'MATH 251', name: 'Differential Equations', credits: 3 },
        { code: 'COE 251', name: 'Object Oriented Programming', credits: 3 },
        { code: 'COE 158', name: 'Introduction to Computer Engineering', credits: 2 },
        { code: 'MATH 152', name: 'Calculus II', credits: 3 },
    ];

    const dbCourses = [];
    for (const c of courses) {
        const freshCourse = await prisma.course.upsert({
            where: { code: c.code },
            update: {},
            create: c,
        });
        dbCourses.push(freshCourse);
    }

    console.log('Courses created.');

    // 4. Create Results for 'smantey' (Student ID: 20123456)
    // We need to perform an upsert on results to avoid unique constraint errors if re-run
    // But we don't have a unique constraint on ID in the upsert `where` clause easily without an ID.
    // We'll just create them and catch errors if they exist, or use deleteMany first.

    const studentId = '20123456';

    // Clear existing results for this student to avoid duplicates during seeding
    await prisma.result.deleteMany({ where: { studentId } });

    const resultsData = [
        { courseCode: 'COE 253', mark: 78, grade: 'A', semId: sem1_2024.id },
        { courseCode: 'COE 257', mark: 85, grade: 'A', semId: sem1_2024.id },
        { courseCode: 'MATH 251', mark: 65, grade: 'B', semId: sem1_2024.id },
        { courseCode: 'COE 251', mark: 92, grade: 'A', semId: sem1_2024.id },
        { courseCode: 'COE 158', mark: 58, grade: 'C', semId: sem2_2024.id }, // Different semester
    ];

    for (const r of resultsData) {
        const course = dbCourses.find(c => c.code === r.courseCode);
        if (course) {
            await prisma.result.create({
                data: {
                    studentId: studentId,
                    courseId: course.id,
                    semesterId: r.semId,
                    mark: r.mark,
                    grade: r.grade,
                },
            });
        }
    }

    console.log('Results seeded successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

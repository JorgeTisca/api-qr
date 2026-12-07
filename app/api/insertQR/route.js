import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

let prisma =
    globalForPrisma.prisma ||
    new PrismaClient({
        log: ["error"],
    });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}

export async function POST(req) {
    try {
        const body = await req.json();
        const { INTERNO } = body;

        if (!INTERNO) {
            return new Response(
                JSON.stringify({ error: "Falta el campo INTERNO" }),
                { status: 400 }
            );
        }

        const existente = await prisma.asistenciaPensionados.findFirst({
            where: { INTERNO },
        });

        if (existente) {
            return new Response(
                JSON.stringify({
                    duplicado: true,
                    INTERNO,
                    mensaje: "Esta persona ya tiene registrada su asistencia",
                }),
                { status: 200 }
            );
        }

        await prisma.asistenciaPensionados.create({
            data: {
                INTERNO,
                FECHA: new Date(),
            },
        });

        const total = await prisma.asistenciaPensionados.count();

        return new Response(
            JSON.stringify({ duplicado: false, INTERNO, total }),
            { status: 200 }
        );
    } catch (err) {
        console.error("Error insertQR:", err);
        return new Response(
            JSON.stringify({
                error: "Error al insertar el registro",
                details: err.message,
            }),
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const total = await prisma.asistenciaPensionados.count();
        return new Response(JSON.stringify({ total }), { status: 200 });
    } catch (err) {
        console.error("Error GET insertQR:", err);
        return new Response(
            JSON.stringify({ error: "No se pudo obtener el total", details: err.message }),
            { status: 500 }
        );
    }
}
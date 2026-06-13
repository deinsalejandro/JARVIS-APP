import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JARVIS · Plataforma SaaS todo-en-uno",
  description:
    "Gestión de tareas, comunicación, CRM, ventas, marketing, RRHH, finanzas, operaciones y coworking con asistente de IA.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

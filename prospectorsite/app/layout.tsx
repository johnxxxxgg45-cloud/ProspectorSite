import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'ProspectorSite — Prospecção local inteligente', description: 'Encontre negócios locais e prepare uma abordagem comercial com dados do Google Places.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }

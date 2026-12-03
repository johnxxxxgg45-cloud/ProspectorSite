import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'ProspectorSite — Encontre negócios sem site', description: 'Prospecção local inteligente com dados abertos do OpenStreetMap.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }

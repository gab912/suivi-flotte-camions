import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'Suivi flotte camions' };

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="fr"><body>
    <header><h1>Suivi flotte camions</h1><p>Application web en ligne avec base de données</p></header>
    <nav>
      <Link href="/">Tableau de bord</Link>
      <Link href="/camions">Camions</Link>
      <Link href="/entretiens">Entretiens</Link>
      <Link href="/stock">Stock</Link>
      <Link href="/conso">Gasoil / AdBlue</Link>
      <Link href="/alertes">Alertes</Link>
    </nav>
    <main>{children}</main>
  </body></html>
}

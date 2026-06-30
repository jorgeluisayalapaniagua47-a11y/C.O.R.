import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1b2d4f]/10 bg-[#1b2d4f] shadow-lg">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between font-sans">
        <Link href="/" className="flex items-center space-x-3 text-white hover:text-slate-200 transition-colors">
          <div className="bg-white/10 p-1.5 rounded-lg border border-white/20">
            <Image src="/logo.png" alt="Clínica Odontológica Reyes Logo" width={32} height={32} className="object-contain" />
          </div>
          <span className="font-bold text-xl tracking-wide bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            Clínica Odontológica Reyes
          </span>
        </Link>
        <nav className="flex items-center space-x-4">
          <Link href="/#trabajos" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Trabajos
          </Link>
          <Link href="/libros" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Libros PDF
          </Link>
          <Link href="/admin" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Acceso Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}

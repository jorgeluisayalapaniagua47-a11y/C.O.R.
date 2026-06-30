export const revalidate = 0;

import { supabase } from "@/lib/supabaseClient";
import CardLibro from "@/components/CardLibro";

export default async function LibrosPage() {
  const { data: libros, error } = await supabase
    .from("libros")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching libros:", error);
  }

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6 tracking-tight">
            Libros en PDF
          </h1>
          <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
            Descubre las publicaciones disponibles en formato PDF. Puedes abrir cada libro desde IPFS.
          </p>
        </div>

        {(!libros || libros.length === 0) ? (
          <div className="flex flex-col items-center justify-center py-20 md:py-32">
            <div className="text-center max-w-md">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-sky-100 rounded-full mb-6">
                <svg className="w-8 h-8 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0 0l-3.3-3.3M12 19.253l3.3-3.3M4.5 7.5a3 3 0 016 0v9a3 3 0 01-6 0v-9zM13.5 7.5a3 3 0 016 0v9a3 3 0 01-6 0v-9z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">No hay libros disponibles</h3>
              <p className="text-slate-500">Aún no se ha publicado ningún libro en PDF. Vuelve más tarde.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {libros.map((libro) => (
              <CardLibro
                key={libro.id}
                id={libro.id}
                title={libro.title}
                description={libro.description}
                pdfCid={libro.pdf_cid}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

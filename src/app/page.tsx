export const revalidate = 0; // Disable caching to always get fresh data

import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import CardTrabajo from "@/components/CardTrabajo";

export default async function Home() {
  const { data: trabajos, error } = await supabase
    .from("trabajos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching trabajos:", error);
    console.error("message:", (error as any)?.message);
    console.error("stack:", (error as any)?.stack);
    try {
      console.error("props:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
    } catch (e) {
      console.error("Could not stringify error properties", e);
    }
  }

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 mb-6 tracking-tight">
            Nuestros Trabajos y Resultados
          </h1>
          <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
            Descubra cómo hemos transformado las sonrisas de nuestros pacientes. 
            Casos clínicos reales con la mejor tecnología y atención personalizada.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="#trabajos"
              className="inline-flex items-center justify-center rounded-full bg-sky-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-700 transition"
            >
              Ver portafolio de trabajos
            </Link>
          </div>
        </div>

        {/* Galería */}
        {!trabajos || trabajos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 md:py-32">
            <div className="text-center max-w-md">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-sky-100 rounded-full mb-6">
                <svg className="w-8 h-8 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">Galería Vacía</h3>
              <p className="text-slate-500 mb-6">
                Aún no hay trabajos publicados. Los casos clínicos pronto estarán disponibles.
              </p>
            </div>
          </div>
        ) : (
          <div id="trabajos" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {trabajos.map((trabajo) => (
              <CardTrabajo
                key={trabajo.id}
                id={trabajo.id}
                title={trabajo.title}
                description={trabajo.description}
                imageCid={trabajo.image_cid}
                isAdmin={false}
              />
            ))}
          </div>
        )}

        {/* Stats Footer */}
        {trabajos && trabajos.length > 0 && (
          <div className="mt-16 md:mt-20 pt-12 border-t border-slate-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 text-center">
              <div>
                <p className="text-3xl md:text-4xl font-bold text-sky-600 mb-2">
                  {trabajos.length}
                </p>
                <p className="text-sm text-slate-600">Casos Publicados</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-bold text-sky-600 mb-2">
                  {trabajos.reduce((acc, t) => acc + t.image_cid.split(",").length, 0)}
                </p>
                <p className="text-sm text-slate-600">Fotografías</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-bold text-sky-600 mb-2">100%</p>
                <p className="text-sm text-slate-600">Digital (IPFS)</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-bold text-sky-600 mb-2">HD</p>
                <p className="text-sm text-slate-600">Calidad Profesional</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

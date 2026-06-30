"use client";

import { useState, useEffect } from "react";
import AdminForm from "@/components/AdminForm";
import BookForm from "@/components/BookForm";
import CardTrabajo from "@/components/CardTrabajo";
import CardLibro from "@/components/CardLibro";
import { deleteFromPinata } from "@/app/actions/upload";
import { supabase } from "@/lib/supabaseClient";
import { Lock, AlertCircle } from "lucide-react";

interface Trabajo {
  id: string;
  title: string;
  description: string;
  image_cid: string;
  created_at?: string;
}

interface Libro {
  id: string;
  title: string;
  description: string;
  pdf_cid: string;
  created_at?: string;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);
  const [libros, setLibros] = useState<Libro[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchTrabajos = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("trabajos")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setTrabajos(data);
    }
    setIsLoading(false);
  };

  const fetchLibros = async () => {
    const { data, error } = await supabase
      .from("libros")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setLibros(data);
    }

    if (error) {
      console.error("Error fetching libros:", error);
    }
  };

  useEffect(() => {
    // Verificar sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      if (session) {
        fetchTrabajos();
        fetchLibros();
      }
    });

    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setIsAuthenticated(!!session);
        if (session) {
          fetchTrabajos();
          fetchLibros();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setAuthError(error.message);
    }
  };

  const handleDeleteTrabajo = async (id: string, imageCid: string) => {
    setDeleteError(null);

    try {
      const cids = imageCid
        .split(",")
        .map((cid) => cid.trim())
        .filter(Boolean);

      for (const cid of cids) {
        const cleanupResult = await deleteFromPinata(cid);
        if (!cleanupResult.success) {
          console.warn(`No se pudo eliminar CID ${cid}:`, cleanupResult.error);
        }
      }

      const { error } = await supabase.from("trabajos").delete().eq("id", id);

      if (error) {
        setDeleteError(`Error al eliminar: ${error.message}`);
        throw error;
      }

      setTrabajos((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      console.error("Error al eliminar trabajo:", err);
      setDeleteError("No se pudo eliminar el trabajo. Intenta nuevamente.");
    }
  };

  const handleDeleteLibro = async (id: string, pdfCid: string) => {
    setDeleteError(null);

    try {
      const cleanupResult = await deleteFromPinata(pdfCid);
      if (!cleanupResult.success) {
        console.warn(`No se pudo eliminar PDF CID ${pdfCid}:`, cleanupResult.error);
      }

      const { error } = await supabase.from("libros").delete().eq("id", id);

      if (error) {
        setDeleteError(`Error al eliminar libro: ${error.message}`);
        throw error;
      }

      setLibros((prev) => prev.filter((l) => l.id !== id));
    } catch (err: any) {
      console.error("Error al eliminar libro:", err);
      setDeleteError("No se pudo eliminar el libro. Intenta nuevamente.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center p-4 bg-gradient-to-b from-slate-50 to-slate-100">
        <form
          onSubmit={handleLogin}
          className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-sm w-full space-y-5"
        >
          <div className="text-center">
            <Lock className="w-12 h-12 mx-auto text-sky-500 mb-4" />
            <h2 className="text-2xl font-semibold text-slate-800 mb-1">Acceso Admin</h2>
            <p className="text-sm text-slate-500">Ingresa tus credenciales Supabase</p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex gap-2 items-start">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Correo
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all"
              placeholder="tu@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-3 px-4 rounded-xl transition-all"
          >
            Ingresar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-1">
              Panel de Administración
            </h1>
            <p className="text-slate-500 text-sm">
              Gestiona tus trabajos y galerías
            </p>
          </div>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              setIsAuthenticated(false);
            }}
            className="text-sm font-medium text-slate-600 hover:text-slate-800 px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Error Global */}
        {deleteError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium mb-1">Error al eliminar</p>
              <p className="text-sm">{deleteError}</p>
            </div>
            <button
              onClick={() => setDeleteError(null)}
              className="text-red-600 hover:text-red-800 font-medium text-sm"
            >
              Descartar
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formularios Admin - Columna 1 */}
          <div className="space-y-8 lg:col-span-1">
            <AdminForm onUploadComplete={fetchTrabajos} />
            <BookForm onUploadComplete={fetchLibros} />
          </div>

          {/* Galería de Trabajos y Libros - Columnas 2-3 */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-slate-800 mb-2">
                  Trabajos Publicados
                </h2>
                <p className="text-sm text-slate-500">
                  {trabajos.length} trabajos en total
                </p>
              </div>

              {isLoading ? (
                <div className="py-12 text-center">
                  <div className="inline-flex items-center gap-2 text-slate-500">
                    <div className="w-4 h-4 bg-sky-500 rounded-full animate-pulse" />
                    Cargando trabajos...
                  </div>
                </div>
              ) : trabajos.length === 0 ? (
                <div className="py-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <p className="text-slate-500 mb-2">No hay trabajos publicados aún</p>
                  <p className="text-sm text-slate-400">
                    Crea tu primer trabajo usando el formulario de la izquierda
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {trabajos.map((trabajo) => (
                    <CardTrabajo
                      key={trabajo.id}
                      id={trabajo.id}
                      title={trabajo.title}
                      description={trabajo.description}
                      imageCid={trabajo.image_cid}
                      isAdmin={true}
                      onDelete={handleDeleteTrabajo}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-slate-800 mb-2">
                  Libros PDF Publicados
                </h2>
                <p className="text-sm text-slate-500">
                  {libros.length} libros en total
                </p>
              </div>

              {libros.length === 0 ? (
                <div className="py-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <p className="text-slate-500 mb-2">No hay libros PDF publicados aún</p>
                  <p className="text-sm text-slate-400">
                    Usa el formulario para subir un nuevo libro en PDF.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {libros.map((libro) => (
                    <CardLibro
                      key={libro.id}
                      id={libro.id}
                      title={libro.title}
                      description={libro.description}
                      pdfCid={libro.pdf_cid}
                      isAdmin={true}
                      onDelete={handleDeleteLibro}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

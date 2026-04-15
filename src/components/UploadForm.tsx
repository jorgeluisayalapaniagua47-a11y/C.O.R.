"use client";

import { useState } from "react";
import { uploadToPinata } from "@/app/actions/upload";
import { supabase } from "@/lib/supabaseClient";
import { UploadCloud, Loader2 } from "lucide-react";

export default function UploadForm({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) {
      setError("Por favor, ingresa el título y selecciona una imagen.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // 1. Upload to Pinata via Server Action
      const formData = new FormData();
      formData.append("file", file);
      const uploadResult = await uploadToPinata(formData);

      if (!uploadResult || !uploadResult.success) {
        throw new Error(uploadResult?.error || "Error desconocido al subir a Pinata");
      }

      const ipfsCid = uploadResult.cid;

      // 2. Save metadata to Supabase
      const { error: dbError } = await supabase
        .from("trabajos")
        .insert({
          title,
          description,
          image_cid: ipfsCid,
        });

      if (dbError) throw dbError;

      // Reset form
      setTitle("");
      setDescription("");
      setFile(null);
      if (document.getElementById("file-upload")) {
        (document.getElementById("file-upload") as HTMLInputElement).value = "";
      }
      if (onUploadComplete) onUploadComplete();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Ocurrió un error inesperado al subir el trabajo.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 max-w-xl mx-auto">
      <h2 className="text-2xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
        <UploadCloud className="text-sky-500" />
        Añadir Nuevo Trabajo
      </h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="title">
            Título
          </label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
            placeholder="Ej: Reconstrucción estética..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="description">
            Descripción
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
            placeholder="Breve explicación del procedimiento..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="file-upload">
            Fotografía
          </label>
          <input
            id="file-upload"
            type="file"
            required
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 transition-all cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full flex justify-center items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Subiendo...
            </>
          ) : (
            "Guardar Trabajo"
          )}
        </button>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import { uploadToPinata, saveLibroToDatabase } from "@/app/actions/upload";
import { UploadCloud, Loader2 } from "lucide-react";

export default function BookForm({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selectedFile = e.target.files?.[0] || null;

    if (selectedFile && selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Solo se permiten archivos PDF.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Ingresa el título del libro.");
      return;
    }

    if (!file) {
      setError("Selecciona un archivo PDF para subir.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadResult = await uploadToPinata(formData);

      if (!uploadResult || !uploadResult.success) {
        throw new Error(uploadResult?.error || "Error desconocido al subir a Pinata");
      }

      const pdfCid = uploadResult.cid;

      const dbResult = await saveLibroToDatabase({
        title: title.trim(),
        description: description.trim(),
        pdf_cid: pdfCid,
      });

      if (!dbResult.success) {
        throw new Error(dbResult.error || "Error al guardar en la base de datos");
      }

      setSuccess("Libro PDF publicado correctamente.");
      setTitle("");
      setDescription("");
      setFile(null);

      const input = document.getElementById("pdf-upload") as HTMLInputElement | null;
      if (input) input.value = "";

      if (onUploadComplete) {
        onUploadComplete();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Ocurrió un error al publicar el libro.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200 max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
        <UploadCloud className="text-sky-500 w-6 h-6" />
        Publicar Libro en PDF
      </h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
            Título
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isUploading}
            className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
            placeholder="Ej. Técnicas avanzadas de blanqueamiento"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
            Descripción
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isUploading}
            className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition resize-none"
            placeholder="Breve descripción del contenido del libro..."
          />
        </div>

        <div>
          <label htmlFor="pdf-upload" className="block text-sm font-medium text-slate-700 mb-1">
            Archivo PDF
          </label>
          <input
            id="pdf-upload"
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            disabled={isUploading}
            className="w-full text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 transition-all"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full inline-flex justify-center items-center gap-2 bg-sky-600 text-white rounded-2xl px-6 py-3 font-semibold hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Subiendo...
            </>
          ) : (
            "Publicar Libro"
          )}
        </button>
      </form>
    </div>
  );
}

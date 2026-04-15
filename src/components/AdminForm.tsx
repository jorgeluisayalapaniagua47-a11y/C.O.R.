"use client";

import { useState, useRef } from "react";
import imageCompression from "browser-image-compression";
import { uploadToPinata } from "@/app/actions/upload";
import { supabase } from "@/lib/supabaseClient";
import { UploadCloud, Loader2, X, AlertCircle, CheckCircle2, Image as ImageIcon } from "lucide-react";

interface CompressedFile {
  file: File;
  preview: string;
  originalSize: number;
  compressedSize?: number;
}

export default function AdminForm({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<CompressedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extensiones permitidas
  const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
  const MAX_FILE_SIZE = 300 * 1024; // 300KB
  const MAX_WIDTH = 1080;

  /**
   * Valida y comprime cada archivo seleccionado
   */
  const validateAndCompressFiles = async (files: FileList) => {
    setError(null);
    const newFiles: CompressedFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExt = "." + file.name.split(".").pop()?.toLowerCase();

      // 1. Validar extensión
      if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
        setError(
          `❌ ${file.name} - Tipo no permitido. Solo acepto: JPG, PNG, WebP`
        );
        continue;
      }

      // 2. Validar tamaño original
      if (file.size > 10 * 1024 * 1024) {
        // 10MB max original
        setError(`❌ ${file.name} - Archivo demasiado grande (máx 10MB)`);
        continue;
      }

      try {
        // 3. Crear preview antes de comprimir
        const preview = URL.createObjectURL(file);
        const originalSize = file.size;

        // 4. Comprimir imagen
        const compressedFile = await imageCompression(file, {
          maxSizeMB: 0.3, // 300KB
          maxWidthOrHeight: MAX_WIDTH,
          useWebWorker: true,
          fileType: "image/webp",
          initialQuality: 0.75,
        });

        // 5. Volver a validar después de comprimir
        if (compressedFile.size > MAX_FILE_SIZE) {
          setError(
            `❌ ${file.name} - Después de comprimir supera 300KB. Intenta con una imagen más pequeña.`
          );
          continue;
        }

        newFiles.push({
          file: compressedFile,
          preview,
          originalSize,
          compressedSize: compressedFile.size,
        });
      } catch (err: any) {
        setError(`❌ ${file.name} - Error al comprimir: ${err.message}`);
      }
    }

    if (newFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await validateAndCompressFiles(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Por favor, ingresa el título del trabajo.");
      return;
    }

    if (selectedFiles.length === 0) {
      setError("Por favor, selecciona al menos una imagen.");
      return;
    }

    setIsUploading(true);

    try {
      // 1. Subir cada imagen a Pinata y recollectar CIDs
      const cids: string[] = [];

      for (const fileData of selectedFiles) {
        const formData = new FormData();
        formData.append("file", fileData.file);

        const uploadResult = await uploadToPinata(formData);

        if (!uploadResult || !uploadResult.success) {
          throw new Error(
            uploadResult?.error ||
              `Error desconocido al subir ${fileData.file.name}`
          );
        }

        cids.push(uploadResult.cid);
      }

      // 2. Unir todos los CIDs con comas
      const imageCidString = cids.join(",");

      // 3. Guardar registro en Supabase con string de CIDs
      const { error: dbError } = await supabase.from("trabajos").insert({
        title: title.trim(),
        description: description.trim(),
        image_cid: imageCidString,
      });

      if (dbError) throw dbError;

      // 4. Éxito - resetear formulario
      setSuccess(
        `✅ Trabajo publicado exitosamente con ${selectedFiles.length} imagen${selectedFiles.length > 1 ? "es" : ""}`
      );

      setTitle("");
      setDescription("");

      // Limpiar previews
      selectedFiles.forEach((f) => URL.revokeObjectURL(f.preview));
      setSelectedFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Callback
      if (onUploadComplete) {
        setTimeout(() => onUploadComplete(), 1200);
      }
    } catch (err: any) {
      console.error(err);
      setError(
        `❌ ${err.message || "Ocurrió un error inesperado al subir el trabajo."}`
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
        <UploadCloud className="text-sky-500 w-6 h-6" />
        Crear Nuevo Trabajo
      </h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex gap-3 items-start">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex gap-3 items-start">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Título */}
        <div>
          <label
            className="block text-sm font-semibold text-slate-700 mb-2"
            htmlFor="title"
          >
            Título del Trabajo *
          </label>
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isUploading}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
            placeholder="Ej: Reconstrucción estética de sonrisa..."
          />
        </div>

        {/* Descripción */}
        <div>
          <label
            className="block text-sm font-semibold text-slate-700 mb-2"
            htmlFor="description"
          >
            Descripción (opcional)
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isUploading}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all disabled:bg-slate-50 disabled:cursor-not-allowed resize-none"
            placeholder="Describe los detalles del caso clínico, técnicas utilizadas, etc..."
          />
        </div>

        {/* Selector de imágenes */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">
            Seleccionar Imágenes * (JPG, PNG, WebP)
          </label>
          <div
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
              isUploading
                ? "bg-slate-50 border-slate-300 cursor-not-allowed"
                : "border-sky-300 bg-sky-50 hover:bg-sky-100 cursor-pointer"
            }`}
            onClick={() => !isUploading && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              disabled={isUploading}
              className="hidden"
            />
            <ImageIcon className="w-8 h-8 text-sky-500 mx-auto mb-2" />
            <p className="text-slate-600 font-medium mb-1">
              Arrastra archivos aquí o haz clic para seleccionar
            </p>
            <p className="text-xs text-slate-500">
              Máx 300KB (se comprimen automáticamente a 1080px, WebP, calidad 75%)
            </p>
          </div>
        </div>

        {/* Gallery de previews */}
        {selectedFiles.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              Imágenes Seleccionadas ({selectedFiles.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {selectedFiles.map((fileData, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50"
                >
                  {/* Imagen */}
                  <img
                    src={fileData.preview}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-24 object-cover"
                  />

                  {/* Info tamaño */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center text-white text-xs text-center p-2">
                    <p className="font-mono">
                      {fileData.compressedSize
                        ? (fileData.compressedSize / 1024).toFixed(1)
                        : "?"}
                      KB
                    </p>
                    <p className="text-xs opacity-75">
                      {fileData.file.name.substring(0, 12)}...
                    </p>
                  </div>

                  {/* Botón eliminar */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      removeFile(idx);
                    }}
                    disabled={isUploading}
                    className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-colors disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botón Publicar */}
        <button
          type="submit"
          disabled={isUploading || selectedFiles.length === 0}
          className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-300 text-white font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Publicando {selectedFiles.length} imagen{selectedFiles.length > 1 ? "es" : ""}...
            </>
          ) : (
            <>
              <UploadCloud className="w-5 h-5" />
              Publicar Trabajo
            </>
          )}
        </button>
      </form>

      {/* Info footer */}
      <div className="mt-6 p-4 bg-slate-50 rounded-xl text-sm text-slate-600 border border-slate-200">
        <p className="font-medium text-slate-700 mb-2">💡 Proceso automático:</p>
        <ul className="space-y-1 text-xs">
          <li>✓ Se comprimen automáticamente a máx 1080px de ancho</li>
          <li>✓ Se convierten a WebP con calidad 75% (calidad profesional)</li>
          <li>✓ Se validan para no exceder 300KB por foto</li>
          <li>✓ Se suben a IPFS vía Pinata y se guardan los CIDs unidos por comas</li>
        </ul>
      </div>
    </div>
  );
}

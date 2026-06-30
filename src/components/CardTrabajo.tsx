"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import ModalDetalle from "./ModalDetalle";

interface CardTrabajoProps {
  id: string;
  title: string;
  description: string;
  imageCid: string; // string de CIDs separados por comas: "CID1,CID2,CID3"
  isAdmin?: boolean;
  onDelete?: (id: string, imageCid: string) => void;
}

export default function CardTrabajo({
  id,
  title,
  description,
  imageCid,
  isAdmin = false,
  onDelete,
}: CardTrabajoProps) {
  // Parse CIDs separados por comas
  const cids = imageCid
    .split(",")
    .map((cid) => cid.trim())
    .filter((cid) => cid.length > 0);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const gatewayUrl =
    process.env.NEXT_PUBLIC_GATEWAY_URL || "https://gateway.pinata.cloud/ipfs/";
  const currentCid = cids[currentImageIndex];
  const imageUrl = `${gatewayUrl}${currentCid}`;

  const hasMultipleImages = cids.length > 1;

  const goToPrevious = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) =>
      prev === 0 ? cids.length - 1 : prev - 1
    );
  };

  const goToNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) =>
      prev === cids.length - 1 ? 0 : prev + 1
    );
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAdmin || !onDelete) return;

    const confirmDelete = window.confirm(
      `¿Eliminar trabajo "${title}"?\n\nEsta acción eliminará también las imágenes de Pinata si es posible.`
    );

    if (confirmDelete) {
      setIsDeleting(true);
      try {
        await onDelete(id, imageCid);
      } catch (error) {
        console.error("Error al eliminar:", error);
        setIsDeleting(false);
      }
    }
  };

  return (
    <>
      <div 
        className="group overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200 hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer"
        onClick={() => setIsModalOpen(true)}
      >
        {/* Contenedor de imagen con carrusel */}
        <div className="relative h-72 w-full overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
          <Image
            key={imageUrl}
            src={imageUrl}
            alt={`${title} - Imagen ${currentImageIndex + 1}`}
            fill
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />

          {/* Overlay gradient para mejor legibilidad de botones */}
          {hasMultipleImages && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          )}

          {/* Botones de navegación - Solo si hay múltiples imágenes */}
          {hasMultipleImages && (
            <>
              {/* Prev */}
              <button
                onClick={goToPrevious}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-800 rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                aria-label="Imagen anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Next */}
              <button
                onClick={goToNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-800 rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                aria-label="Siguiente imagen"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Indicador de posición - Minimalista */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs font-medium px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                {currentImageIndex + 1} / {cids.length}
              </div>

              {/* Puntos de navegación */}
              <div className="absolute bottom-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                {cids.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentImageIndex(idx);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      idx === currentImageIndex
                        ? "bg-white w-6"
                        : "bg-white/50 w-2 hover:bg-white/75"
                    }`}
                    aria-label={`Ir a imagen ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Indicador de múltiples imágenes (Siempre visible) */}
          {hasMultipleImages && (
            <div className="absolute top-3 left-3 bg-sky-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              📸 {cids.length} fotos
            </div>
          )}

          {/* Botón eliminar - Solo para admin */}
          {isAdmin && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="absolute top-3 right-3 bg-red-500/90 hover:bg-red-600 disabled:bg-red-400 text-white rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100 disabled:cursor-not-allowed"
              title="Eliminar trabajo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Contenido - Tarjeta */}
        <div className="p-6 space-y-3">
          <h3 className="text-lg font-semibold text-slate-800 line-clamp-2 group-hover:text-sky-600 transition-colors">
            {title}
          </h3>

          {description && (
            <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
              {description}
            </p>
          )}

          {/* Footer Info */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs font-medium text-sky-600">
              {cids.length} imagen{cids.length > 1 ? "es" : ""}
            </span>
            <span className="text-xs text-slate-400">IPFS</span>
          </div>
        </div>
      </div>

      {/* Modal de Detalle */}
      <ModalDetalle
        title={title}
        description={description}
        imageCidString={imageCid}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}


"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface ModalDetalleProps {
  title: string;
  description: string;
  imageCidString: string; // String separado por comas: "CID1,CID2,CID3"
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalDetalle({
  title,
  description,
  imageCidString,
  isOpen,
  onClose,
}: ModalDetalleProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Parse CIDs
  const cids = imageCidString
    .split(",")
    .map((cid) => cid.trim())
    .filter((cid) => cid.length > 0);

  const gatewayUrl =
    process.env.NEXT_PUBLIC_GATEWAY_URL || "https://gateway.pinata.cloud/ipfs/";
  const currentCid = cids[currentImageIndex];
  const imageUrl = `${gatewayUrl}${currentCid}`;

  // Control de visibilidad para animación
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      // Deshabilitar scroll del body
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // Manejo de tecla Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const goToPrevious = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? cids.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) =>
      prev === cids.length - 1 ? 0 : prev + 1
    );
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop con animación */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
          isVisible ? "opacity-50" : "opacity-0"
        }`}
        onClick={handleBackdropClick}
      />

      {/* Modal centrado */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleBackdropClick}
      >
        <div
          className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-300"
          style={{
            animation: isVisible
              ? "modalSlideIn 0.3s ease-out"
              : "modalSlideOut 0.3s ease-out",
          }}
        >
          {/* Header con botón de cierre */}
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 md:px-8 py-4 flex items-center justify-between rounded-t-3xl z-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 line-clamp-1">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="ml-4 p-2 hover:bg-slate-100 rounded-full transition-colors flex-shrink-0"
              aria-label="Cerrar modal"
            >
              <X className="w-6 h-6 text-slate-600" />
            </button>
          </div>

          {/* Contenido */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
            {/* Galería principal */}
            <div className="space-y-4">
              {/* Imagen grande con carrusel */}
              <div className="relative bg-gradient-to-b from-slate-50 to-slate-100 rounded-2xl overflow-hidden w-full h-[450px] md:h-[700px]">
                <Image
                  key={imageUrl}
                  src={imageUrl}
                  alt={`${title} - Imagen ${currentImageIndex + 1}`}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 900px"
                  priority
                />

                {/* Botones de navegación - Si hay múltiples imágenes */}
                {cids.length > 1 && (
                  <>
                    <button
                      onClick={goToPrevious}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 rounded-full p-3 shadow-lg transition-all"
                      aria-label="Imagen anterior"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>

                    <button
                      onClick={goToNext}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 rounded-full p-3 shadow-lg transition-all"
                      aria-label="Siguiente imagen"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>

                    {/* Indicador de posición */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm font-semibold px-4 py-2 rounded-full">
                      {currentImageIndex + 1} / {cids.length}
                    </div>
                  </>
                )}
              </div>

              {/* Miniaturas - Grid de imágenes pequeñas */}
              {cids.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {cids.map((cid, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`flex-shrink-0 relative rounded-lg overflow-hidden border-2 transition-all ${
                        idx === currentImageIndex
                          ? "border-sky-500 ring-2 ring-sky-300"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Image
                        src={`${gatewayUrl}${cid}`}
                        alt={`${title} - Miniatura ${idx + 1}`}
                        width={80}
                        height={80}
                        unoptimized
                        className="object-cover w-20 h-20"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Descripción - Historia Clínica */}
            <div className="space-y-4">
              <div className="border-l-4 border-sky-500 pl-6">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Historia Clínica
                </h3>
                <p className="text-slate-700 leading-relaxed text-lg whitespace-pre-wrap">
                  {description || "Sin descripción disponible."}
                </p>
              </div>
            </div>

            {/* Info de fotos */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 font-medium">
                    📸 Imágenes en esta publicación
                  </p>
                  <p className="text-2xl font-bold text-sky-600 mt-1">
                    {cids.length}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-600 font-medium">
                    Almacenado en
                  </p>
                  <p className="text-xl font-bold text-slate-800 mt-1">IPFS</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer - Botón de cierre */}
          <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 md:px-8 py-4 rounded-b-3xl">
            <button
              onClick={onClose}
              className="w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>

        <style jsx>{`
          @keyframes modalSlideIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }

          @keyframes modalSlideOut {
            from {
              opacity: 1;
              transform: scale(1);
            }
            to {
              opacity: 0;
              transform: scale(0.95);
            }
          }
        `}</style>
      </div>
    </>
  );
}

"use client";

import { Trash2, BookOpen } from "lucide-react";

interface CardLibroProps {
  id: string;
  title: string;
  description: string;
  pdfCid: string;
  isAdmin?: boolean;
  onDelete?: (id: string, pdfCid: string) => void;
}

export default function CardLibro({
  id,
  title,
  description,
  pdfCid,
  isAdmin = false,
  onDelete,
}: CardLibroProps) {
  const gatewayUrl =
    process.env.NEXT_PUBLIC_GATEWAY_URL || "https://gateway.pinata.cloud/ipfs/";
  const pdfUrl = `${gatewayUrl}${pdfCid}`;

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(pdfUrl, "_blank");
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin || !onDelete) return;

    const confirmDelete = window.confirm(
      `¿Eliminar libro "${title}"?\n\nEsta acción eliminará el PDF de Pinata y la publicación.`
    );

    if (confirmDelete) {
      onDelete(id, pdfCid);
    }
  };

  return (
    <div className="group bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition duration-300 overflow-hidden">
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
              {description || "Sin descripción adicional."}
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={handleDelete}
              className="text-red-600 hover:text-red-800 rounded-full p-2 transition"
              aria-label="Eliminar libro"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <button
            onClick={handleOpen}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 text-white px-4 py-2 text-sm font-semibold hover:bg-sky-700 transition"
          >
            <BookOpen className="w-4 h-4" />
            Ver PDF
          </button>
          <span className="text-xs text-slate-500 uppercase tracking-[0.18em]">
            PDF en IPFS
          </span>
        </div>
      </div>
    </div>
  );
}

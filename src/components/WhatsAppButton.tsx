"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

export default function WhatsAppButton() {
  const [isOpen, setIsOpen] = useState(false);

  const whatsappNumbers = [
    { number: "74177528", link: "https://wa.me/+59174177528?text=Hola,%20me%20gustaría%20agendar%20una%20cita%20o%20pedir%20más%20información." },
    { number: "75547913", link: "https://wa.me/+59175547913?text=Hola,%20me%20gustaría%20agendar%20una%20cita%20o%20pedir%20más%20información." },
    { number: "69160179", link: "https://wa.me/+59169160179?text=Hola,%20me%20gustaría%20agendar%20una%20cita%20o%20pedir%20más%20información." },
  ];

  return (
    <>
      {/* Botón principal flotante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-green-500 text-white rounded-full shadow-lg hover:bg-green-600 hover:scale-110 transition-all duration-300"
        aria-label="Contactar por WhatsApp"
      >
        {isOpen ? (
          <X className="w-7 h-7" />
        ) : (
          <MessageCircle className="w-7 h-7" />
        )}
      </button>

      {/* Menú desplegable de números */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 bg-white rounded-2xl shadow-2xl border border-green-200 overflow-hidden min-w-max">
          <div className="bg-green-500 text-white px-4 py-3 font-semibold text-sm">
            Selecciona un número:
          </div>
          {whatsappNumbers.map((item, idx) => (
            <a
              key={idx}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-3 text-slate-800 font-medium hover:bg-green-50 transition-colors border-b border-green-100 last:border-b-0 flex items-center space-x-3"
            >
              <span className="text-green-500 text-lg">💬</span>
              <span className="text-green-700 font-bold">{item.number}</span>
            </a>
          ))}
        </div>
      )}

      {/* Backdrop para cerrar el menú */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

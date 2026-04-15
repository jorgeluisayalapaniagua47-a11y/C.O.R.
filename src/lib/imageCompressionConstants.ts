/**
 * Constantes para compresión de imágenes en el cliente
 * Configuración de browser-image-compression
 */

export const IMAGE_COMPRESSION_CONFIG = {
  // Tamaño máximo del archivo después de comprimir (300KB)
  maxSizeMB: 0.3,

  // Ancho o alto máximo (se mantiene aspect ratio)
  maxWidthOrHeight: 1080,

  // Usar Web Worker para no bloquear el main thread
  useWebWorker: true,

  // Formato de salida preferido
  fileType: "image/webp" as const,

  // Calidad inicial (0.75 = buena calidad sin ser pesado)
  initialQuality: 0.75,
};

// Extensiones permitidas
export const ALLOWED_FILE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

// Tamaño máximo original (10MB)
export const MAX_ORIGINAL_FILE_SIZE = 10 * 1024 * 1024;

// Tamaño máximo después de comprimir (300KB)
export const MAX_COMPRESSED_FILE_SIZE = 300 * 1024;

// Validar si una extensión es permitida
export const isFileTypeAllowed = (filename: string): boolean => {
  const ext = "." + filename.split(".").pop()?.toLowerCase();
  return ALLOWED_FILE_EXTENSIONS.includes(ext);
};

// Formatear tamaño de archivo en formato legible
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

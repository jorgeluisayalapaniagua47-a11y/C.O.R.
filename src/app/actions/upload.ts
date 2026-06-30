"use server";

/**
 * Server Action para subir archivos a Pinata (IPFS)
 * Maneja archivos pre-comprimidos del cliente
 *
 * @param formData - FormData con clave "file" conteniendo el archivo a subir
 * @returns { success: boolean, cid?: string, error?: string }
 */
export async function uploadToPinata(formData: FormData) {
  try {
    const file = formData.get("file") as File;

    // Validar que se proporcionó un archivo
    if (!file) {
      return { success: false, error: "No se proporcionó archivo" };
    }

    // Validar variables de entorno
    if (!process.env.PINATA_JWT) {
      console.error("PINATA_JWT no está configurada");
      return { success: false, error: "Error de configuración del servidor" };
    }

    // Crear FormData para Pinata
    const pinataData = new FormData();
    pinataData.append("file", file);

    // Metadatos opcionales para mejor seguimiento en Pinata Dashboard
    pinataData.append(
      "pinataMetadata",
      JSON.stringify({
        name: file.name,
        uploadedAt: new Date().toISOString(),
      })
    );

    // Subir a Pinata
    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PINATA_JWT}`,
      },
      body: pinataData,
    });

    // Manejar errores de respuesta
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const errorMsg =
        errorData?.error?.details || `Error ${res.status} al subir a Pinata`;
      return { success: false, error: errorMsg };
    }

    const resData = await res.json();

    // Validar que Pinata retornó el CID
    if (!resData.IpfsHash) {
      return {
        success: false,
        error: "Pinata no retornó un CID válido",
      };
    }

    return { success: true, cid: resData.IpfsHash };
  } catch (error: any) {
    console.error("Error en uploadToPinata:", error);
    return {
      success: false,
      error: error.message || "Error desconocido al subir a Pinata",
    };
  }
}

export async function deleteFromPinata(cid: string) {
  try {
    if (!cid) {
      return { success: false, error: "CID inválido para eliminación" };
    }

    if (!process.env.PINATA_JWT) {
      console.error("PINATA_JWT no está configurada");
      return { success: false, error: "Error de configuración del servidor" };
    }

    const res = await fetch(`https://api.pinata.cloud/pinning/unpin/${encodeURIComponent(cid)}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${process.env.PINATA_JWT}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        error: errorData?.error?.details || `Error ${res.status} al eliminar en Pinata`,
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error en deleteFromPinata:", error);
    return {
      success: false,
      error: error.message || "Error desconocido al eliminar en Pinata",
    };
  }
}

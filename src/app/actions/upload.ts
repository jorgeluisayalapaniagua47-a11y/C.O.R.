"use server";

function getPinataAuthHeaders(): Record<string, string> {
  const pinataJwt = process.env.PINATA_JWT?.trim();
  const pinataApiKey = process.env.PINATA_API_KEY?.trim();
  const pinataSecretApiKey = process.env.PINATA_SECRET_API_KEY?.trim();

  if (pinataJwt) {
    return { Authorization: `Bearer ${pinataJwt}` };
  }

  if (pinataApiKey && pinataSecretApiKey) {
    return {
      pinata_api_key: pinataApiKey,
      pinata_secret_api_key: pinataSecretApiKey,
    };
  }

  throw new Error(
    "No hay credenciales de Pinata configuradas. Usa PINATA_JWT o PINATA_API_KEY/PINATA_SECRET_API_KEY con permisos de pinning."
  );
}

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

    const headers = getPinataAuthHeaders();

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
      headers,
      body: pinataData,
    });

    // Manejar errores de respuesta
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const errorMsg =
        errorData?.error?.details || errorData?.detail || errorData?.message || `Error ${res.status} al subir a Pinata`;

      if (/required scopes|scope/i.test(errorMsg)) {
        return {
          success: false,
          error:
            "Pinata rechazó la autenticación. Crea un API key o JWT con permisos de pinning para subir archivos.",
        };
      }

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

    const headers = getPinataAuthHeaders();

    const res = await fetch(`https://api.pinata.cloud/pinning/unpin/${encodeURIComponent(cid)}`, {
      method: "DELETE",
      headers,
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

/**
 * Inserta un trabajo en Supabase usando la clave de servicio
 */
export async function saveTrabajoToDatabase(data: {
  title: string;
  description: string;
  image_cid: string;
}) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return {
        success: false,
        error:
          "Error de configuración del servidor: falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.",
      };
    }

    const response = await fetch(
      `${supabaseUrl}/rest/v1/trabajos`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceRoleKey}`,
          apikey: serviceRoleKey,
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData?.message || `Error ${response.status} al guardar en Supabase`,
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error en saveTrabajoToDatabase:", error);
    return {
      success: false,
      error: error.message || "Error desconocido al guardar en Supabase",
    };
  }
}

/**
 * Inserta un libro en Supabase usando la clave de servicio
 */
export async function saveLibroToDatabase(data: {
  title: string;
  description: string;
  pdf_cid: string;
}) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return {
        success: false,
        error:
          "Error de configuración del servidor: falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.",
      };
    }

    const response = await fetch(
      `${supabaseUrl}/rest/v1/libros`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceRoleKey}`,
          apikey: serviceRoleKey,
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData?.message || `Error ${response.status} al guardar en Supabase`,
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error en saveLibroToDatabase:", error);
    return {
      success: false,
      error: error.message || "Error desconocido al guardar en Supabase",
    };
  }
}

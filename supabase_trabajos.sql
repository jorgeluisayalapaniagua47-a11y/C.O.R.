-- 1. Crear la tabla de trabajos
CREATE TABLE IF NOT EXISTS public.trabajos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    title character varying NOT NULL,
    description text NULL,
    image_cid character varying NOT NULL, -- Guardamos el CID de Pinata
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT trabajos_pkey PRIMARY KEY (id)
);

-- 2. Habilitar Seguridad de Nivel de Fila (RLS)
ALTER TABLE public.trabajos ENABLE ROW LEVEL SECURITY;

-- 3. POLÍTICA DE LECTURA: Cualquier persona puede ver los trabajos en la web
CREATE POLICY "Permitir lectura pública" 
ON public.trabajos 
FOR SELECT 
TO public 
USING (true);

-- 4. POLÍTICA DE INSERCIÓN: Solo el admin (autenticado) puede añadir trabajos
CREATE POLICY "Permitir inserción a admins" 
ON public.trabajos 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 5. POLÍTICA DE ELIMINACIÓN: Solo el admin (autenticado) puede borrar trabajos
CREATE POLICY "Permitir eliminación a admins" 
ON public.trabajos 
FOR DELETE 
TO authenticated 
USING (true);

-- 6. POLÍTICA DE ACTUALIZACIÓN: Solo el admin (autenticado) puede editar trabajos
CREATE POLICY "Permitir actualización a admins" 
ON public.trabajos 
FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);
-- Crear la tabla de libros PDF
CREATE TABLE IF NOT EXISTS public.libros (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    title character varying NOT NULL,
    description text NULL,
    pdf_cid character varying NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT libros_pkey PRIMARY KEY (id)
);

-- Habilitar Seguridad de Nivel de Fila (RLS) para libros
ALTER TABLE public.libros ENABLE ROW LEVEL SECURITY;

-- POLÍTICA DE LECTURA: Cualquier persona puede ver los libros en la web
CREATE POLICY "Permitir lectura pública libros" 
ON public.libros 
FOR SELECT 
TO public 
USING (true);

-- POLÍTICA DE INSERCIÓN: Solo el admin (autenticado) puede añadir libros
CREATE POLICY "Permitir inserción a admins libros" 
ON public.libros 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- POLÍTICA DE ELIMINACIÓN: Solo el admin (autenticado) puede borrar libros
CREATE POLICY "Permitir eliminación a admins libros" 
ON public.libros 
FOR DELETE 
TO authenticated 
USING (true);

-- POLÍTICA DE ACTUALIZACIÓN: Solo el admin (autenticado) puede editar libros
CREATE POLICY "Permitir actualización a admins libros" 
ON public.libros 
FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

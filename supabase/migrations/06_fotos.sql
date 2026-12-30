-- 06. Armazenamento das fotos.

-- Bucket privado e sem políticas: só o servidor lê; o envio usa URL assinada.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ocorrencias', 'ocorrencias', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp']);

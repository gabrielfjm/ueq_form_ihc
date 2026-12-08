-- Cada versão passa a ter o próprio link. Antes o link era um só e cada pessoa ia para a versão com menos
-- respostas; agora quem abre o link de uma versão responde aquela versão.

-- Mesmo alfabeto de src/lib/estudos.ts (sem 0/o, 1/l/i) e o mesmo tamanho; livre entre estudos e versões
CREATE OR REPLACE FUNCTION gerar_slug_publico() RETURNS text
LANGUAGE plpgsql VOLATILE AS $$
DECLARE
  alfabeto constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  slug text;
BEGIN
  LOOP
    slug := '';
    FOR i IN 1..6 LOOP
      slug := slug || substr(alfabeto, 1 + floor(random() * length(alfabeto))::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM "estudo" WHERE "slug_publico" = slug)
      AND NOT EXISTS (SELECT 1 FROM "versao" WHERE "slug_publico" = slug);
  END LOOP;
  RETURN slug;
END
$$;

ALTER TABLE "versao" ADD COLUMN "slug_publico" TEXT;

-- A primeira versão herda o link do estudo: os links já enviados continuam valendo e levam a ela
UPDATE "versao" v SET "slug_publico" = e."slug_publico"
FROM "estudo" e
WHERE v."estudo_id" = e."id"
  AND v."ordem" = (SELECT MIN(o."ordem") FROM "versao" o WHERE o."estudo_id" = v."estudo_id");

UPDATE "versao" SET "slug_publico" = gerar_slug_publico() WHERE "slug_publico" IS NULL;

ALTER TABLE "versao" ALTER COLUMN "slug_publico" SET NOT NULL;
ALTER TABLE "versao" ALTER COLUMN "slug_publico" SET DEFAULT gerar_slug_publico();

CREATE UNIQUE INDEX "versao_slug_publico_key" ON "versao"("slug_publico");

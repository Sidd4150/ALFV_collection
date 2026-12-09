BEGIN;

ALTER TABLE "Figure" ADD COLUMN "brand" TEXT;

UPDATE "Figure"
SET "brand" = substring("description" FROM '^Brand: (.+)\. Release type:')
WHERE "isThirdParty" AND "description" LIKE 'Brand: %. Release type:%';

UPDATE "Figure" AS figure
SET "brand" = legacy.brand
FROM (VALUES
  ('airoq-studio-ultra-ego-vegeta-head', 'Air&OQ Studio'),
  ('beast-deities-broly', 'Beast Deities'),
  ('black-hole-toys-tk-custom-3rd-party-ultimate-gohan-headsculpt', 'Black Hole Toys / TK Custom'),
  ('demoniacal-fit-true-warrior', 'Demoniacal Fit'),
  ('gm-studio-broly-1', 'GM Studio'),
  ('ha-ha006-10-son-gohan-super-saiyan-2-head-sculpt-accessory', 'HA'),
  ('ha011-a-beast-gohan-head', 'HA'),
  ('ha011-b-beast-gohan-head', 'HA'),
  ('ha011-c-beast-gohan-head', 'HA'),
  ('hm006-08-ssj-mystery-gohan-accessory-pack', 'HM'),
  ('ls-studio-moro', 'LS Studio'),
  ('mythos-anime-sun-wukong-z03-3rd-party-figuarts-ultra-instinct-goku', 'Mythos Anime'),
  ('nt-goku', 'N&T'),
  ('recustom-3rd-party-figuarts-super-saiyan-3-ultra-ego-vegeta-head-set', 'Recustom'),
  ('tk-customs-broly-head-sculpts', 'TK Custom')
) AS legacy(slug, brand)
WHERE figure.slug = legacy.slug AND figure."isThirdParty" AND figure.brand IS NULL;

CREATE INDEX "Figure_isThirdParty_brand_idx" ON "Figure"("isThirdParty", "brand");

COMMIT;

/** @jest-environment node */
import sharp from "sharp";
import { InvalidPhotoError, normalizePhoto } from "@/lib/occurrences/photos";

jest.mock("@/lib/supabase/admin", () => ({ createAdminClient: jest.fn() }));
jest.mock("@/lib/server-action", () => ({ logServerError: jest.fn() }));

const createImage = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#336699" } });

test("remove os metadados, inclusive o GPS, e corrige a rotação", async () => {
  const photo = await createImage(40, 20)
    .withExif({ IFD0: { Make: "Celular" }, IFD3: { GPSLatitudeRef: "S", GPSLatitude: "23/1 33/1 0/1" } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();
  expect((await sharp(photo).metadata()).exif).toBeDefined();
  const result = await sharp(await normalizePhoto(photo)).metadata();
  expect(result).toMatchObject({ format: "webp", width: 20, height: 40 });
  expect(result.exif).toBeUndefined();
});

test("reduz fotos grandes", async () => {
  const photo = await createImage(4000, 1000).png().toBuffer();
  expect(await sharp(await normalizePhoto(photo)).metadata()).toMatchObject({ width: 2560, height: 640 });
});

test("recusa arquivo que não é imagem e formato fora da lista", async () => {
  await expect(normalizePhoto(Buffer.from("<script>alert(1)</script>"))).rejects.toThrow(InvalidPhotoError);
  await expect(normalizePhoto(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'))).rejects.toThrow(InvalidPhotoError);
  await expect(normalizePhoto(await createImage(9, 9).gif().toBuffer())).rejects.toThrow(InvalidPhotoError);
});

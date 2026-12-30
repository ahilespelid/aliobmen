import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';

import { ApiError, remote } from './api';
import type { T } from './i18n';

export type Picked = { name: string; uri: string; image: boolean; blob: Blob };

const LIMIT = 8 * 1024 * 1024;

function picked(uri: string, image: boolean, name: string | null | undefined, web: Blob | undefined, t: T): Picked {
  const blob = web ?? (new File(uri) as unknown as Blob);
  if (blob.size > LIMIT) throw new ApiError(t('tooBig'));
  return { uri, image, blob, name: name || uri.split('/').pop() || 'file' };
}

export async function pickImage(t: T): Promise<Picked | null> {
  const r = await launchImageLibraryAsync({
    mediaTypes: ['images'], quality: 0.8,
    // iPhone хранит фото в HEIC, а сервер принимает JPG, PNG и WEBP.
    preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  const a = r.assets?.[0];
  if (!a) return null;
  if (a.file || /\.(jpe?g|png|webp)$/i.test(a.uri)) return picked(a.uri, true, a.fileName, a.file, t);
  const jpeg = await (await ImageManipulator.manipulate(a.uri).renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  return picked(jpeg.uri, true, null, undefined, t);
}

export async function pickPdf(t: T): Promise<Picked | null> {
  const r = await getDocumentAsync({ type: 'application/pdf' });
  const a = r.assets?.[0];
  return a ? picked(a.uri, false, a.name, a.file, t) : null;
}

const EXT: Record<string, string> = {
  'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
  'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'video/mp4': 'mp4',
};

/** Скачивает файл во временную папку и показывает его средствами телефона. */
export async function openRemote(path: string, t: T) {
  const { uri, headers } = remote(path);
  let file: File;
  try {
    const r = await fetch(uri, { headers });
    if (!r.ok) throw new Error();
    const type = (r.headers.get('Content-Type') ?? '').split(';')[0];
    const named = /filename="[^"]*(\.[a-z0-9]{1,8})"/i.exec(r.headers.get('Content-Disposition') ?? '')?.[1];
    file = new File(Paths.cache, `aliobmen${path.replace(/\W+/g, '-')}${EXT[type] ? `.${EXT[type]}` : named ?? ''}`);
    file.create({ overwrite: true });
    await file.write(new Uint8Array(await r.arrayBuffer()));
  } catch {
    throw new ApiError(t('failed'));
  }
  if (!(await File.canPreview(file))) throw new ApiError(t('cannotOpen'));
  await File.preview(file);
}

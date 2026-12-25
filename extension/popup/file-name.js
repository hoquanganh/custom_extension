export function safeName(title) {
  return title.replace(/[\\/:*?"<>|~\s\x00-\x1f]+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 150);
}

export function mediaName({ title, url, video }) {
  // shortcut: links without an extension are assumed mp3/mp4, read Content-Type if a site serves others
  const ext = new URL(url).pathname.match(/\.(mp3|m4a|mp4|webm|ogg|wav|flac)$/i)?.[1].toLowerCase() ?? (video ? 'mp4' : 'mp3');
  return `${safeName(title) || 'media'}.${ext}`;
}

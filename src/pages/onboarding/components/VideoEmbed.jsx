import { toEmbedUrl } from '../lib/youtube.js';

export default function VideoEmbed({ url, title = 'Pull Global welcome video' }) {
  const src = toEmbedUrl(url);
  if (!src) return null;
  return (
    <div className="video-embed">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}

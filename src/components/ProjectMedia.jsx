import { urlForOptimized } from '@/sanity/lib/image';
import VideoEmbed from './VideoEmbed';

export default function ProjectMedia({ project, className }) {
  const { mainImage, title, videoUrl } = project;
  const thumbnail = mainImage?.asset ? urlForOptimized(mainImage, { width: 900, quality: 82 }) : null;

  if (videoUrl) return <VideoEmbed url={videoUrl} title={title} thumbnail={thumbnail} />;
  if (!thumbnail) return null;
  return <img src={thumbnail} alt={title} className={className} loading="lazy" decoding="async" />;
}

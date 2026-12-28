import { stripStega } from './normalize.js';

export function homeSummary(summary, biography) {
  if (stripStega(summary)) return summary;
  const bio = stripStega(biography);
  return bio.length > 280 ? bio.slice(0, 280) + '...' : bio;
}

export const featuredQuery = `*[_type == "project" && featured == true]
  | order(featuredOrder asc, orderRank asc, _createdAt desc) {
    _id, title, subtitle, customLabel, year, role, category, videoUrl, mainImage
  }`;

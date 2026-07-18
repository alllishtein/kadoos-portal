/**
 * News public loader — CMS-first with static fallback (Sprint 6/9).
 */

export {
  listPublicNewsArticles as listNewsArticles,
  getPublicNewsArticle as getNewsArticle,
  getPublicRelatedNewsArticles as getRelatedNewsArticles,
  getPublicNewsSlugs as getNewsSlugs,
} from "./public/content";

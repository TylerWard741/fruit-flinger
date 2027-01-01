export interface ChapterDef {
  id: string;
  title: string;
  levelIds: string[];
}

export const CHAPTERS: ChapterDef[] = [
  {
    id: "chapter-1",
    title: "The Garden / Orchard",
    levelIds: [
      "level-01",
      "level-02",
      "level-03",
      "level-04",
      "level-05",
      "level-06",
      "level-07",
      "level-08",
      "level-09",
      "level-10",
    ],
  },
];

export const DEFAULT_CHAPTER_ID = CHAPTERS[0].id;

export function getChapter(chapterId: string): ChapterDef {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter) {
    throw new Error(`Unknown chapter id "${chapterId}"`);
  }
  return chapter;
}

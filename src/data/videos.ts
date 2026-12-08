// YouTube videos shown in the "On camera" section of the home page.
// To add a video: copy one block, paste the YouTube id (the part after "v=" or "youtu.be/").
// Fill `title`, `description` and `uploadDate` (YYYY-MM-DD) when you can: Google needs all three
// to show the video in search results (VideoObject schema). Videos without them still appear on the page.
export type Video = {
  id: string;
  label: string;          // small caption above the thumbnail
  title?: string;         // the video's title on YouTube
  description?: string;   // one or two sentences
  uploadDate?: string;    // YYYY-MM-DD
  featured?: boolean;     // the big tile (use for one video only)
};

export const videos: Video[] = [
  { id: '1xwV4AUG_ws', label: 'Podcast · Guest conversation', featured: true },
  { id: 'gSs5JYHvw_U', label: 'Mind & Marketing' },
  { id: 'bELDye1-vCI', label: 'Mind & Marketing' },
  { id: '4NmRW1jLiyo', label: 'Mind & Marketing' },
  { id: 'Hfh7xzB3RW8', label: 'Mind & Marketing' },
];

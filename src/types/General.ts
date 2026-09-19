export interface Question {
  title: string;
  id: string;
  no: number;
  slug: string;
  question: string | null;
  flag?: string | null;
  score: number;
  difficulty: "easy" | "medium" | "hard" | "expert";
  site_url: string | null;
  unlocks_challenge_id: string | null;
  categories?: { slug: string; label: string }[];
  assets?: {
    type: "audio" | "video" | "image" | "zip" | "pdf" | "srt" | "url";
    id: string;
    url: string;
    name: string;
    question_id: string;
    downloadable: boolean;
    transcript?: {
      audio_id: string;
      transcript_id: string;
    };
  }[];
}

export interface submission {
  id: string;
  time: string;
  position: number;
  question_id: string;
  user_id: string;
  question?: Question;
}

export interface Teams {
  score: number;
  solvedCount: number;
  id: string;
  username: string;
  email: string;
  password?: string;
  role: "participant" | "admin";
}

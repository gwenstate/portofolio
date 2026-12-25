import { useEffect, useState } from "react";

export type Profile = {
  name: string;
  role: string;
  campus: string;
  about: string;
  photo: string;
  cvUrl: string;
  githubUsername: string;
  links: Record<string, string>;
  skills: string[];
};
export type Project = {
  name: string;
  description: string | null;
  url: string;
  demo: string | null;
  language: string | null;
  image: string;
};
export type Certificate = { title: string; issuer: string; image: string };
export type Media = { editable: boolean; files: Record<string, string> };

export function useApi<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setData)
      .catch(() => setFailed(true));
  }, [url]);
  return { data, failed };
}

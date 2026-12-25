
// EDIT SEMUA DATA LO DI SINI
export const profile = {
  name: "Felisitas Gwenda Frecia",
  role: "Full Stack Developer",
  campus: "Telkom University Jakarta",
  about: "Gw bangun aplikasi web dari database sampai tampilan.",
  photo: "/foto.svg", // taruh foto di frontend/public lalu ganti, mis. "/foto.jpg"
  cvUrl: "", // link PDF CV lo
  githubUsername: "gwenstate", // username aja, bukan link
  links: { LinkedIn: "", "X (Twitter)": "", Instagram: "", Email: "mailto:khonggwen@gmail.com" }, // Email: "mailto:nama@email.com"
  skills: ["React", "TypeScript", "Node.js", "Express", "PostgreSQL", "Git"],
};

export const certificates = Array.from({ length: 10 }, (_, i) => ({
  title: `Sertifikat Demo ${i + 1}`,
  issuer: "Nama penerbit",
  image: "", // mis. "/sertifikat-1.jpg"
}));

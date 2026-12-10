export interface TeamMember {
  slug: string;
  name_ar: string;
  name_en: string;
  role_ar: string;
  role_en: string;
  bio_ar: string;
  bio_en: string;
  image: string;
  linkedin: string;
}

export const team: TeamMember[] = [
  {
    slug: "muhand-essam",
    name_ar: "مهند عصام",
    name_en: "Muhand Essam",
    role_ar: "المؤسس المشارك والرئيس التنفيذي",
    role_en: "Co-Founder & CEO",
    bio_ar: "مهندس برمجيات ورائد أعمال، يقود Lyvo Shop نحو مستقبل التجارة الإلكترونية في مصر.",
    bio_en: "Software engineer and entrepreneur, leading Lyvo Shop towards the future of e-commerce in Egypt.",
    image: "/images/team/placeholder.jpg",
    linkedin: "https://www.linkedin.com/in/muhand-essam",
  },
  {
    slug: "placeholder-1",
    name_ar: "اسم الموظف (TODO)",
    name_en: "Employee Name (TODO)",
    role_ar: "المسمى الوظيفي (TODO)",
    role_en: "Job Title (TODO)",
    bio_ar: "نبذة مختصرة (TODO).",
    bio_en: "Short bio (TODO).",
    image: "/images/team/placeholder.jpg",
    linkedin: "#",
  },
  // ضف باقي الأعضاء هنا
];
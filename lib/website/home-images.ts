export type HomeImage = {
  src: string;
  alt: string;
};

export const HOME_HERO_IMAGE: HomeImage = {
  src: "/home/hero.jpg",
  alt: "نمای شهری و پروژه‌های ساختمانی — گروه مهندسین کادوس",
};

export const HOME_INTRO_IMAGES: HomeImage[] = [
  {
    src: "/home/intro-plans.jpg",
    alt: "میز مهندسی و نقشه‌های فنی",
  },
  {
    src: "/home/intro-site.jpg",
    alt: "کارگاه ساختمانی و نظارت میدانی",
  },
];

export const HOME_GALLERY_IMAGES: HomeImage[] = [
  {
    src: "/home/gallery-team.jpg",
    alt: "تیم مهندسی در محل پروژه",
  },
  {
    src: "/home/gallery-structure.jpg",
    alt: "سازه فلزی در حال اجرا",
  },
  {
    src: "/home/intro-site.jpg",
    alt: "نظارت و اجرای پروژه",
  },
];

export const HOME_PROJECT_IMAGES: Record<string, HomeImage> = {
  "industrial-complex-north": {
    src: "/home/project-industrial.jpg",
    alt: "مجتمع صنعتی — نمونه پروژه کادوس",
  },
  "urban-tower-tehran": {
    src: "/home/project-tower.jpg",
    alt: "برج اداری — نمونه پروژه کادوس",
  },
  "pipeline-corridor": {
    src: "/home/project-field.jpg",
    alt: "پروژه زیربنایی — نمونه پروژه کادوس",
  },
  "plant-upgrade": {
    src: "/home/project-plant.jpg",
    alt: "کارخانه صنعتی — نمونه پروژه کادوس",
  },
};

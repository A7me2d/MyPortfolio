export interface OpenzeroStepText {
  title: string;
  text: string;
  alt: string;
}

export interface OpenzeroStep {
  key: string;
  icon: string;
  /** The Mochi step has no screenshot; the template draws its pairing scene instead. */
  image?: { src: string; width: number; height: number };
  en: OpenzeroStepText;
  ar: OpenzeroStepText;
}

const coreBrain = { src: 'assets/openzero/core-brain.webp', width: 1425, height: 662 };

export const openzeroSteps: readonly OpenzeroStep[] = [
  {
    key: 'mission',
    icon: 'fa-solid fa-crosshairs',
    image: { src: 'assets/openzero/welcome.webp', width: 1459, height: 895 },
    en: {
      title: 'Start with a mission',
      text: 'Describe the work and the outcome you want to reach.',
      alt: 'Openzero welcome screen with the product logo'
    },
    ar: {
      title: 'ابدأ بهدف',
      text: 'حدّد المطلوب إنجازه والنتيجة اللي عايز توصل لها.',
      alt: 'شاشة ترحيب Openzero بشعار المنتج'
    }
  },
  {
    key: 'plan',
    icon: 'fa-solid fa-diagram-project',
    image: coreBrain,
    en: {
      title: 'Plan',
      text: 'Split the mission into tasks with clear responsibilities before implementation starts.',
      alt: 'Core Brain in Openzero'
    },
    ar: {
      title: 'خطّط',
      text: 'قسّم الهدف لمهام بمسؤوليات واضحة قبل ما التنفيذ يبدأ.',
      alt: 'العقل المركزي في Openzero'
    }
  },
  {
    key: 'build',
    icon: 'fa-solid fa-terminal',
    image: { src: 'assets/openzero/office-desks.webp', width: 1481, height: 846 },
    en: {
      title: 'Build',
      text: 'Assign tasks to worker desks and bring implementation and reports back into one workspace.',
      alt: 'Openzero Super Agent desks connected to Core Brain'
    },
    ar: {
      title: 'نفّذ',
      text: 'وزّع المهام على مكاتب العمل، واجمع التنفيذ والتقارير في نفس المساحة.',
      alt: 'مكاتب Super Agent متصلة بالـ Core Brain في Openzero'
    }
  },
  {
    key: 'review',
    icon: 'fa-solid fa-code-branch',
    image: { src: 'assets/openzero/editor.webp', width: 1600, height: 902 },
    en: {
      title: 'Review',
      text: 'Compare the result with the original task and review what still needs attention.',
      alt: 'Openzero code editor beside its agent conversation panel'
    },
    ar: {
      title: 'راجع',
      text: 'قارن المخرجات بالمطلوب، وراجع النواقص قبل اعتماد الشغل.',
      alt: 'محرر Openzero بجوار محادثة المساعد'
    }
  },
  {
    key: 'context',
    icon: 'fa-solid fa-layer-group',
    image: coreBrain,
    en: {
      title: 'Carry context forward',
      text: 'Keep project context and previous decisions in view when planning the next task.',
      alt: 'Close-up of Core Brain in Openzero'
    },
    ar: {
      title: 'كمّل من آخر قرار',
      text: 'خلّي سياق المشروع والقرارات السابقة جزء من طريقة الشغل على المهمة اللي بعدها.',
      alt: 'لقطة مقرّبة للعقل المركزي في Openzero'
    }
  },
  {
    key: 'mochi',
    icon: 'fa-solid fa-mobile-screen',
    en: {
      title: 'Mochi',
      text: 'Pair your phone with Openzero using a QR code and confirm the connection on your laptop.',
      alt: 'Mochi'
    },
    ar: {
      title: 'Mochi',
      text: 'اربط موبايلك بـ Openzero برمز QR، وأكّد الربط من اللابتوب.',
      alt: 'Mochi'
    }
  }
];

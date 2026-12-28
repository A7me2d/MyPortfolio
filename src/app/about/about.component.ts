import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import * as Aos from 'aos';
import { CommonModule, ViewportScroller } from '@angular/common';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';
import { MeteorsComponent } from '../shared/meteors/meteors.component';

interface PersonalInfo {
  label: string;
  value: string;
  icon: string;
  /** Phone numbers and emails keep their order inside Arabic text. */
  ltr?: boolean;
  /** Takes two columns, for long values. */
  wide?: boolean;
}

interface Skill {
  name: string;
  percentage?: number;
  icon: string;
  category: 'frontend' | 'backend';
}

interface Experience {
  date: string;
  title: string;
  company: string;
  description: string;
}

interface Education {
  dateEn: string;
  dateAr: string;
  degreeEn: string;
  degreeAr: string;
  institutionEn: string;
  institutionAr: string;
  description: string;
}

interface TimelineItem {
  date: string;
  title: string;
  place: string;
  description: string;
}

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, MeteorsComponent],
  templateUrl: './about.component.html'
})
export class AboutComponent implements OnInit, OnDestroy {
  readonly profiles = [
    { name: 'GitHub', url: 'https://github.com/A7me2d', icon: 'fa-brands fa-github' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/ahmed-hany-03b643291/', icon: 'fa-brands fa-linkedin' }
  ];
  readonly skillFilters = ['all', 'frontend', 'backend'];
  readonly achievements = [
    {
      icon: 'fa-solid fa-code-branch',
      titleEn: 'Built Openzero',
      titleAr: 'طوّرت Openzero',
      descriptionEn: 'Designed and built a workspace for planning, coding, and reviewing development tasks.',
      descriptionAr: 'صمّمت وطوّرت مساحة عمل لتخطيط مهام التطوير وتنفيذها ومراجعتها.'
    },
    {
      icon: 'fa-solid fa-book-open',
      titleEn: 'Digital Library Interfaces',
      titleAr: 'واجهات المكتبات الرقمية',
      descriptionEn: 'Contributed Angular interfaces for browsing digital libraries and managing their content.',
      descriptionAr: 'ساهمت في تطوير واجهات Angular لتصفّح المكتبات الرقمية وإدارة محتواها.'
    },
    {
      icon: 'fa-solid fa-chart-column',
      titleEn: 'Training Reports',
      titleAr: 'تقارير التدريب',
      descriptionEn: 'Built frontend reporting views for attendance, learner progress, and assessment results.',
      descriptionAr: 'طوّرت واجهات تقارير الحضور وتقدّم المتدربين ونتائج التقييم.'
    }
  ];
  personalInfo: PersonalInfo[] = [
    { label: 'about.name', value: 'about.nameValue', icon: 'fa-solid fa-user' },
    { label: 'about.phone', value: 'about.phoneValue', icon: 'fa-solid fa-phone', ltr: true },
    { label: 'about.city', value: 'about.cityValue', icon: 'fa-solid fa-location-dot' },
    { label: 'about.degree', value: 'about.degreeValue', icon: 'fa-solid fa-graduation-cap' },
    { label: 'about.email', value: 'about.emailValue', icon: 'fa-solid fa-envelope', ltr: true, wide: true },
    { label: 'about.freelance', value: 'about.freelanceValue', icon: 'fa-solid fa-briefcase' }
  ];

  skills: Skill[] = [
    { name: 'Angular', percentage: 100, icon: 'fa-brands fa-angular', category: 'frontend' },
    { name: 'TypeScript', percentage: 90, icon: 'fa-brands fa-js', category: 'frontend' },
    { name: 'JavaScript', percentage: 95, icon: 'fa-brands fa-js', category: 'frontend' },
    { name: 'HTML', percentage: 100, icon: 'fa-brands fa-html5', category: 'frontend' },
    { name: 'CSS / SCSS', percentage: 90, icon: 'fa-brands fa-sass', category: 'frontend' },
    { name: 'Bootstrap', percentage: 100, icon: 'fa-brands fa-bootstrap', category: 'frontend' },
    { name: 'Tailwind CSS', percentage: 88, icon: 'fa-solid fa-wind', category: 'frontend' },
    { name: 'RxJS', percentage: 91, icon: 'fa-solid fa-code', category: 'frontend' },
    { name: 'NgRx', percentage: 95, icon: 'fa-solid fa-layer-group', category: 'frontend' },
    { name: 'Angular Signals', percentage: 87, icon: 'fa-solid fa-wave-square', category: 'frontend' },
    { name: 'Nx Monorepo', percentage: 89, icon: 'fa-solid fa-cubes', category: 'frontend' },
    { name: 'Jest', percentage: 91, icon: 'fa-solid fa-vial', category: 'frontend' },
    { name: 'Playwright', percentage: 88, icon: 'fa-solid fa-masks-theater', category: 'frontend' },
    { name: 'C#', percentage: 70, icon: 'fa-brands fa-microsoft', category: 'backend' },
    { name: 'ASP.NET Core', percentage: 94, icon: 'fa-brands fa-microsoft', category: 'backend' },
    { name: 'REST APIs', percentage: 85, icon: 'fa-solid fa-plug', category: 'backend' },
    { name: 'Entity Framework Core', percentage: 95, icon: 'fa-solid fa-database', category: 'backend' },
    { name: 'SQL Server / MySQL', percentage: 90, icon: 'fa-solid fa-database', category: 'backend' }
  ];

  experiences: Experience[] = [
    {
      date: 'about.experience1.date',
      title: 'about.experience1.title',
      company: 'about.experience1.company',
      description: 'about.experience1.description'
    },
    {
      date: 'about.experience2.date',
      title: 'about.experience2.title',
      company: 'about.experience2.company',
      description: 'about.experience2.description'
    }
  ];

  education: Education[] = [
    {
      dateEn: 'Sep 2018 – Feb 2023',
      dateAr: 'سبتمبر 2018 – فبراير 2023',
      degreeEn: 'Bachelor of Computer Science',
      degreeAr: 'بكالوريوس علوم الحاسب',
      institutionEn: 'Nahda University in Beni Suef (NUB)',
      institutionAr: 'جامعة النهضة ببني سويف (NUB)',
      description: ''
    }
  ];

  filteredSkills: Skill[] = [];
  activeFilter: string = 'all';
  currentLang: string;
  copyMessageKey = '';
  private copyMessageTimer?: ReturnType<typeof setTimeout>;
  private languageSubscription: Subscription;

  constructor(
    private viewportScroller: ViewportScroller,
    private translationService: TranslationService
  ) {
    this.filteredSkills = [...this.skills];
    this.currentLang = this.translationService.getCurrentLang();
    this.languageSubscription = this.translationService.lang$.subscribe(lang => {
      this.currentLang = lang;
    });
  }

  ngOnDestroy(): void {
    this.languageSubscription.unsubscribe();
    clearTimeout(this.copyMessageTimer);
  }

  ngOnInit(): void {
    Aos.init({
      duration: 800,
      easing: 'ease-in-out',
      once: true,
      offset: 100
    });
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }

  get experienceItems(): TimelineItem[] {
    return this.experiences.map(item => ({
      date: this.t(item.date),
      title: this.t(item.title),
      place: this.t(item.company),
      description: this.t(item.description)
    }));
  }

  get educationItems(): TimelineItem[] {
    const arabic = this.currentLang === 'ar';
    return this.education.map(item => ({
      date: arabic ? item.dateAr : item.dateEn,
      title: arabic ? item.degreeAr : item.degreeEn,
      place: arabic ? item.institutionAr : item.institutionEn,
      description: item.description
    }));
  }

  filterSkills(category: string): void {
    this.activeFilter = category;
    if (category === 'all') {
      this.filteredSkills = [...this.skills];
    } else {
      this.filteredSkills = this.skills.filter(skill => skill.category === category);
    }
  }

  async copyToClipboard(key: string): Promise<void> {
    let messageKey = 'about.copied';
    try {
      // Missing on insecure origins, and can be refused by the visitor.
      await navigator.clipboard.writeText(this.t(key));
    } catch {
      messageKey = 'about.copyFailed';
    }
    clearTimeout(this.copyMessageTimer);
    this.copyMessageKey = messageKey;
    this.copyMessageTimer = setTimeout(() => this.copyMessageKey = '', 2500);
  }
}

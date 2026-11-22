import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import * as Aos from 'aos';
import { CommonModule, ViewportScroller } from '@angular/common';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';

interface PersonalInfo {
  label: string;
  value: string;
  icon: string;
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

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss' , './about.component2.scss' , './about.component3.scss']
})
export class AboutComponent implements OnInit, OnDestroy {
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
    { label: 'about.phone', value: 'about.phoneValue', icon: 'fa-solid fa-phone' },
    { label: 'about.city', value: 'about.cityValue', icon: 'fa-solid fa-location-dot' },
    { label: 'about.degree', value: 'about.degreeValue', icon: 'fa-solid fa-graduation-cap' },
    { label: 'about.email', value: 'about.emailValue', icon: 'fa-solid fa-envelope' },
    { label: 'about.freelance', value: 'about.freelanceValue', icon: 'fa-solid fa-briefcase' }
  ];

  skills: Skill[] = [
    { name: 'Angular', percentage: 100, icon: 'fa-brands fa-angular', category: 'frontend' },
    { name: 'TypeScript', percentage: 90, icon: 'fa-brands fa-js', category: 'frontend' },
    { name: 'JavaScript', percentage: 95, icon: 'fa-brands fa-js', category: 'frontend' },
    { name: 'HTML', percentage: 100, icon: 'fa-brands fa-html5', category: 'frontend' },
    { name: 'CSS / SCSS', percentage: 90, icon: 'fa-brands fa-sass', category: 'frontend' },
    { name: 'RxJS', icon: 'fa-solid fa-code', category: 'frontend' },
    { name: 'Bootstrap', percentage: 100, icon: 'fa-brands fa-bootstrap', category: 'frontend' },
    { name: 'C#', percentage: 70, icon: 'fa-brands fa-microsoft', category: 'backend' },
    { name: 'ASP.NET Core', icon: 'fa-brands fa-microsoft', category: 'backend' },
    { name: 'REST APIs', percentage: 85, icon: 'fa-solid fa-plug', category: 'backend' },
    { name: 'Entity Framework Core', icon: 'fa-solid fa-database', category: 'backend' },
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

  filterSkills(category: string): void {
    this.activeFilter = category;
    if (category === 'all') {
      this.filteredSkills = [...this.skills];
    } else {
      this.filteredSkills = this.skills.filter(skill => skill.category === category);
    }
  }

  copyToClipboard(text: string): void {
    const value = this.t(text);
    navigator.clipboard.writeText(value).then(() => {
      this.showCopyFeedback();
    });
  }

  private showCopyFeedback(): void {
    const notification = document.createElement('div');
    notification.className = 'copy-notification';
    notification.textContent = 'Copied to clipboard!';
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 2000);
  }

  downloadResume(): void {
    const link = document.createElement('a');
    link.href = 'assets/image/Ahmed_Hany_cv.pdf';
    link.download = 'Ahmed_Hany_cv.pdf';
    link.click();
  }
}

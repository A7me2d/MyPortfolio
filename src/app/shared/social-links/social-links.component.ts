import { Component, Input } from '@angular/core';

export type SocialLinksVariant = 'hero' | 'portrait' | 'footer';

@Component({
  selector: 'app-social-links',
  standalone: true,
  templateUrl: './social-links.component.html',
  styleUrls: ['./social-links.component.scss']
})
export class SocialLinksComponent {
  @Input() variant: SocialLinksVariant = 'hero';
  @Input() label = 'Social profiles';

  readonly links = [
    {
      name: 'Facebook',
      url: 'https://www.facebook.com/profile.php?id=100006490234174&mibextid=LQQJ4d',
      icon: 'fa-brands fa-facebook'
    },
    { name: 'WhatsApp', url: 'https://wa.me/+201285033997', icon: 'fa-brands fa-whatsapp' },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/ahmedhany.9?igsh=MWRyaGVhNHgzeG5sdQ%3D%3D&utm_source=qr',
      icon: 'fa-brands fa-instagram'
    },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/ahmed-hany-03b643291/', icon: 'fa-brands fa-linkedin' }
  ];
}

import { Component } from '@angular/core';

/** Openzero and its phone app, joined by a QR code. */
@Component({
  selector: 'app-mochi-pairing',
  templateUrl: './mochi-pairing.component.html',
  host: {
    class: 'flex h-full items-center justify-center gap-[3%] bg-[radial-gradient(circle_at_50%_50%,#956a9c59,transparent_60%),linear-gradient(155deg,#462d4f,#1b172c)] p-[4%]'
  }
})
export class MochiPairingComponent {}

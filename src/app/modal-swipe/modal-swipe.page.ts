import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ModalController, Platform } from '@ionic/angular';
import { SwiperContainer } from 'swiper/element';

@Component({
  selector: 'app-modal-swipe',
  templateUrl: './modal-swipe.page.html',
  styleUrls: ['./modal-swipe.page.scss'],
})
export class ModalSwipePage implements OnInit {
  @Input() images: any;
  @Input() indexImg: number;

  constructor(
    public modalController: ModalController,
    public platform: Platform
  ) {}

  ngOnInit(): void {
    this.platform.ready().then(async () => {
    });
  }
  ngAfterViewInit() {
    
  }
  close(): void {
    this.modalController.dismiss();
  }

  procesing(indice: number, img: number): void {
    console.log(indice, img);
  }
}

import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NavController } from '@ionic/angular';
import { SwiperContainer } from 'swiper/element';

@Component({
  selector: 'app-init',
  templateUrl: './init.page.html',
  styleUrls: ['./init.page.scss'],
})
export class InitPage implements OnInit {
  @ViewChild('slides', { static: false }) swiperContainer:
    | ElementRef<SwiperContainer>
    | undefined;

  index: any = 0;
  viewEntered = false;

  slideOpts = {
    initialSlide: 0,
  };

  constructor(private nav: NavController) {}

  ngOnInit() {}

  ionViewDidEnter() {
    this.viewEntered = true;
  }

  slideChanged(ev) {

    this.index = this.swiperContainer.nativeElement.swiper.activeIndex;
    console.log(this.index);
  }

  slideNext(): void {
    this.swiperContainer.nativeElement.swiper.slideNext();
  }

  navigateToAuthentication() {
    
    localStorage.setItem('intro-seen', 'yes');
    this.nav.navigateRoot('/tabs/about-me').then(() => {
      setTimeout(() => {
        this.nav.navigateForward('/home');
      }, 4000);
    });
  }
}

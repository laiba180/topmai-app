import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NavParams, ModalController, Platform } from '@ionic/angular';
// import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';

@Component({
  selector: 'app-product-zoom',
  templateUrl: './product-zoom.page.html',
  styleUrls: ['./product-zoom.page.scss'],
})
export class ProductZoomPage implements OnInit {

  @ViewChild('slidesZoom', { static: true }) slides: ElementRef | undefined;
  slideOpts = {
    initialSlide: 0,
    speed: 400,
    loop: true,
    zoom: {
      minRatio: 1,
      maxRatio: 3,
      toggle: true,
      containerClass: 'swiper-zoom-container',
      zoomedSlideClass: 'swiper-slide-zoomed'
    }
  };
  images: any = [];
  type: any = 0;

  constructor(
    public navParams: NavParams,
    public modalCtrl: ModalController,
    public platform: Platform
  ) {

  }

  ngOnInit() {
    const index = this.navParams.get('index');
    this.type = this.navParams.get('type');
    const image = this.navParams.get('imgurl');
    console.log(index);
    console.log(this.type);
    console.log(image);

    if (this.type === 1) {
      for (let i = 0; i < image.length; ++i) {
        this.images.push(image[i].UrlImage);
      }
      this.slides.nativeElement.slideTo(index + 1);
    } 
    this.images.push(image);

    this.platform.ready().then(async () => {
      // const insets = await SafeArea.getSafeAreaInsets();
      // document.getElementById('canceltopProduct').style.marginTop = insets.top.toString() + 'px';
    });
  }
  ngAfterViewInit() {
  
  }
  

  dismiss() {
    this.modalCtrl.dismiss();
  }

}

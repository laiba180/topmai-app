import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {NavController, Platform} from '@ionic/angular';
import {Location} from '@angular/common';
import {GlobalEventService} from '../services/global-event.service';
import { UtilService } from '../services/util.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
})
export class TabsPage implements OnInit {

  constructor(
    private router: Router,
    private platform: Platform,
    private location: Location,
    private navCtl: NavController,
    private event: GlobalEventService,
    private util: UtilService,

  ) {

    this.platform.backButton.subscribeWithPriority(10, (processNextHandler) => {
      if (this.router.url === '/tabs/home' || this.router.url === '/init') {
        navigator['app'].exitApp();
      } else {
        this.location.back();
      }
    });

  }

  ngOnInit() {

  
  }

  gotoHome() {
    if (this.router.url === '/tabs/home') {
      this.router.navigate(['/tabs/home'], { replaceUrl: true });
    } else {
      this.router.navigate(['/tabs/home']);
    }
  }

  async gotoChat() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(
        'Debe completar su perfil para poder realizar esta acción'
      );
      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    const uid = localStorage.getItem('uid');
    if (uid != null && uid != 'undefined' && uid != 'false') {
      this.navCtl.navigateForward(`chat`);
    }
    
  }

  gotoCarrito() {
    this.router.navigate([`favorites`]);
  }

  gotoEnvios() {
    //this.router.navigate([`order-wizard`]);
    this.navCtl.navigateForward(`/tabs/categories`);
  }

  async gotoMomentos() {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(
        'Debe completar su perfil para poder realizar esta acción'
      );
      this.router.navigate(['authentication/edit-profile']);

      return;
    }
    this.navCtl.navigateForward([`discover`]);
  }

}

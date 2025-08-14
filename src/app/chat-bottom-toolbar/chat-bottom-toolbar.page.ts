import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { PlusPopupModelPage } from '../chat/plus-popup-model/plus-popup-model.page';
import { AlbumModelPage } from '../chat/album-model/album-model.page';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-chat-bottom-toolbar',
  templateUrl: './chat-bottom-toolbar.page.html',
  styleUrls: ['./chat-bottom-toolbar.page.scss'],
})
export class ChatBottomToolbarPage implements OnInit, OnDestroy {

  closed$ = new Subject<boolean>();
  showTabs = true;

  constructor(private router: Router, public modalController: ModalController) { }

  ngOnInit() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      takeUntil(this.closed$)
    ).subscribe((event: NavigationEnd) => {
      if (event.url.includes('/one-chat')) {
        this.showTabs = false;
      } else if (event.url.includes('/oneChat')) {
        this.showTabs = false;
      } else {
        this.showTabs = true;
      }
    });
  }

  ngOnDestroy() {
    this.closed$.next(true);
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: PlusPopupModelPage,
      cssClass: 'my-custom-class'
    });
    return await modal.present();
  }

  gotoHome() {
    this.router.navigate([`tabs/home`]);
  }

  gotoDiscover() {
    const id = localStorage.getItem('uid');
    this.router.navigate(['/discovertwo', id]);
  }

  gotoWallet() {
    this.router.navigate([`chat/wallet`]);
  }



}

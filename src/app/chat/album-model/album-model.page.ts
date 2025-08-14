import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { UtilService } from '../../services/util.service';

@Component({
  selector: 'app-album-model',
  templateUrl: './album-model.page.html',
  styleUrls: ['./album-model.page.scss'],
})
export class AlbumModelPage implements OnInit {
  constructor(
    public modalController: ModalController,
    private router: Router,
    private util: UtilService
  ) {}

  ngOnInit() {}

  dismiss() {
    this.modalController.dismiss({
      dismissed: true,
    });
  }

  addCategory() {
    this.dismiss();
    //this.router.navigate([`add-categories`]);
  }

  gotoDiscovertwo() {
    this.dismiss();
    this.router.navigate([`/tabs/about-me/my-publications`]);
  }

  gotoDiscover() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.dismiss();
      this.router.navigate(['authentication']);
    } else {
      this.dismiss();
      this.router.navigate(['/discovertwo', uid]);
    }
  }
}

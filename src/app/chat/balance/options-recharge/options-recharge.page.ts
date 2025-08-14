import { Component, OnInit } from '@angular/core';
import { NavParams, ModalController, AlertController } from '@ionic/angular';
import { ModalStorePage } from '../../modal-store/modal-store.page';
import { RechargeDialogPage } from '../recharge-dialog/recharge-dialog.page';

@Component({
  selector: 'app-options-recharge',
  templateUrl: './options-recharge.page.html',
  styleUrls: ['./options-recharge.page.scss'],
})
export class OptionsRechargePage implements OnInit {

  data: number = 0;
  id: any;

  constructor(
    public modalController: ModalController,
    private nav: NavParams
  ) { 
    this.data = this.nav.get('data');
    this.id = this.nav.get('id');
  }

  ngOnInit() {
  } 

  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }

  async payStore() {
    this.dismiss();
    const modal = await this.modalController.create({
      component: ModalStorePage,
      cssClass: 'my-model-class-pin'
    });

    modal.onDidDismiss().then((data) => {
    });

    return await modal.present();
  }


  async recharges() {
    this.dismiss();
    const modal = await this.modalController.create({
      component: RechargeDialogPage,
      componentProps: { data: this.data, id: this.id }
    });

    modal.onDidDismiss().then((data) => {
    });

    return await modal.present();
  }

}

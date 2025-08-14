import { Component, OnInit } from '@angular/core';
import {ModalController} from '@ionic/angular';
import {ReciptConfirmationModelPage} from '../recipt-confirmation-model/recipt-confirmation-model.page';

@Component({
  selector: 'app-one-item-buy-model',
  templateUrl: './one-item-buy-model.page.html',
  styleUrls: ['./one-item-buy-model.page.scss'],
})
export class OneItemBuyModelPage implements OnInit {
  qty;
  constructor(public modalController: ModalController) {
    this.qty=1;
  }

  ngOnInit() {
  }
  plus(){
    this.qty+=1;
  }
  minus(){
    if(this.qty>0){
      this.qty-=1;
    }
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: true
    });
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: ReciptConfirmationModelPage,
    });
    return await modal.present();
  }
}

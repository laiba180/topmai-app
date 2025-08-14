import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { WalletService } from '../../services/wallet.service';
import { ModalController } from '@ionic/angular';
import { UtilService } from '../../services/util.service';
import { ModalRequestStorePage } from '../../../app/chat/modal-request-store/modal-request-store.page';

@Component({
  selector: 'app-list-req-store',
  templateUrl: './list-req-store.page.html',
  styleUrls: ['./list-req-store.page.scss'],
})
export class ListReqStorePage implements OnInit {

  showEfec: boolean = true;
  payments: any = [];

  constructor(
    private util: UtilService,
    private router: Router,
    private location: Location,
    private wallet: WalletService,
    private modalController: ModalController
  ) { }

  ionViewWillEnter(){

    let id = localStorage.getItem('perfilid');

    let data = {
      id: id
    }

    this.wallet.storePayRequest(data).subscribe((res: any) => {
      console.log(res);
      this.showEfec = false;
      this.payments = res;
    });
  }

  ngOnInit() {
  }

  goBack(){
    this.location.back();
  }

  async showCodeBar(item){
    const modal = await this.modalController.create({
      component: ModalRequestStorePage,
      cssClass: 'my-model-class-barcode',
      componentProps: {data: item}
    });

    modal.onDidDismiss().then((data) => {

    });

    return await modal.present();
  }

}

import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { PopupModelPage } from '../transferencia/popup-model/popup-model.page';
import { PopupModel1Page } from '../transferencia/popup-model1/popup-model1.page';

import { WalletService } from '../../services/wallet.service';


@Component({
  selector: 'app-monedero',
  templateUrl: './monedero.page.html',
  styleUrls: ['./monedero.page.scss'],
})
export class MonederoPage implements OnInit {

  balance: number = 0;
  loading: boolean = true;
  pending: number = 0;
  idWallet: any;
  hasPin: any;

  constructor(
    private router: Router,
    private location: Location,
    public modalController: ModalController,
    private wallet: WalletService) { }

  ngOnInit() {

  }

  ionViewWillEnter() {
    this.getSaldo();
    this.getSaldoPendiente();
    this. checkIfUserHasPin();
  }

  goBack() {
    this.location.back();
  }

  gotoBalance() {
    this.router.navigate([`balance`]);
  }

  goToTransfer() {
    this.router.navigate([`transfer`]);
  }

  gotoAddcard() {
    this.router.navigate([`my-cards`]);
  }

  gotoBankAccount() {
    this.router.navigate([`bankaccounts-list`]);
  }

  async getSaldo() {
    this.idWallet = JSON.parse(localStorage.getItem('UserProfile'));

    const id = this.idWallet.WalletId;
    this.loading = true;
    await this.wallet.getBalance(id).subscribe((res: any) => {
      if (res.isSuccess) {
        this.balance = res.result;
        this.loading = false;
      }
    }, error => {
      this.loading = false;
    });
  }

  async getSaldoPendiente() {
    let data = {
      id: localStorage.getItem('uid')
    }
    await this.wallet.getPendingAmountByUserId(data).subscribe((res: any) => {
      this.pending = res;
    }, error => {
    });
  }
  checkIfUserHasPin() {
    let data = {
      id: localStorage.getItem('uid')
    };
    this.wallet.hasPin(data).subscribe(
      (hasPin) => {
        this.hasPin = hasPin;
      },
      (error) => {
        console.error('Error al verificar el PIN del usuario:', error);
      }
    );
  }
  async presentModal() {
    const modal = await this.modalController.create({
      component: PopupModel1Page,
    });
    return await modal.present();
  }

}

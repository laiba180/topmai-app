import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { PopoverController, NavController } from '@ionic/angular';
import { PopupRechargesPage } from '../../popup-recharges/popup-recharges.page';
import { ModalController,AlertController } from '@ionic/angular';
import { PaymentDialogPage } from '../one-chat/payment-dialog/payment-dialog.page';
import { WithdrawalsDialogPage } from './withdrawals-dialog/withdrawals-dialog.page';
import { RechargeDialogPage } from './recharge-dialog/recharge-dialog.page';
import { OptionsRechargePage } from './options-recharge/options-recharge.page';
import { ModalCardsPage } from '../modal-cards/modal-cards.page';
import { ModalStorePage } from '../modal-store/modal-store.page';
import { WalletService } from '../../services/wallet.service';
import { Router } from '@angular/router';

import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-balance',
  templateUrl: './balance.page.html',
  styleUrls: ['./balance.page.scss'],
})
export class BalancePage implements OnInit {

  iduser = localStorage.getItem('uid');
  montotraido: any;
  montoenvista: number = 0;

  balance: number = 0;
  loading: boolean = true;
  pending: number = 0;
  idWallet: any;
  nWallet: number = 0;
  rechargesArray: any = [];

  constructor(
    private location: Location,
    public popoverController: PopoverController,
    public modalController: ModalController,
    private wallet: WalletService,
    private router: Router,
    private navCtrl: NavController,
    public alertController: AlertController,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.idWallet = JSON.parse(localStorage.getItem('UserProfile'));
    console.log(this.idWallet);
    this.getSaldo();
    this.getSaldoPendiente();
  }

  goBack() {
    this.location.back();
  }

  async getSaldo() {

    const id = this.idWallet.WalletId;
    this.nWallet = id;
    console.log(id);
    this.loading = true;
    await this.wallet.getBalance(id).subscribe((res: any) => {
      if (res.isSuccess) {
        this.balance = res.result;
        this.loading = false;
        //this.nWallet = res.profile.wallet.walletNumber;
      }
      this.getRecharges();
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

  async getRecharges() {
    let data = this.idWallet.WalletId;
    await this.wallet.getRecharges(data).subscribe((res: any) => {
      console.log(res);
      this.rechargesArray = res.result;
    }, error => {
    });
  }

  async getInfoRecharge() {
    const modal = await this.modalController.create({
      component: OptionsRechargePage,
      cssClass: 'my-custom-class',
      componentProps: { data: this.nWallet, id: this.idWallet }
    });

    modal.onDidDismiss().then((data) => {
      this.getSaldo();
      this.getSaldoPendiente();
    });

    return await modal.present();
  }

  async getDetailRecharge(item) {
    
    const modal = await this.modalController.create({
      component: WithdrawalsDialogPage,
      componentProps: { data: item }
    });

    modal.onDidDismiss().then((data) => {
      this.getSaldo();
      this.getSaldoPendiente();
    });

    return await modal.present();
    
  }
 
  async presentAmountModal() {
    const translations = await this.translate.get([
      'CANTIDAD',
      'INGRESAR_CANTIDAD',
      'CANCELAR',
      'CONTINUAR'
    ]).toPromise();

    const alert = await this.alertController.create({
      header: translations.CANTIDAD,
      inputs: [
        {
          name: 'amount',
          type: 'number',
          placeholder: translations.INGRESAR_CANTIDAD
        }
      ],
      buttons: [
        {
          text: translations.CANCELAR,
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: translations.CONTINUAR,
          handler: (data) => {
            const amount = data.amount;
            if (amount > 0) {
              this.presentRechargeModal(amount);
            } else {
              // Manejar el caso en el que la cantidad no es válida
              console.log('Cantidad no válida');
            }
          }
        }
      ]
    });
  
    await alert.present();
  }
  
  async presentRechargeModal(amount: number) {
    const translations = await this.translate.get([
      'METODO_PAGO',
      'TARJETA',
      'TRANSFERENCIA'
    ]).toPromise();

    const alert = await this.alertController.create({
      header: translations.METODO_PAGO,
      buttons: [
        {
          text: translations.TARJETA,
          handler: () => {
            this.recharges('Tarjeta',amount);
          }
        },
        {
          text: translations.TRANSFERENCIA,
          handler: () => {
            this.recharges('Transferencia',amount);
          }
        }
      ]
    });

    await alert.present();
  }

  async recharges(selectedMethod: string,amount: number) {
    console.log("entro aca");

    const modal = await this.modalController.create({
      component: RechargeDialogPage,
      componentProps: { data: this.nWallet, id: this.idWallet ,paymentMethod: selectedMethod,amount:amount}
    });

    modal.onDidDismiss().then((data) => {
      this.getSaldo();
      this.getSaldoPendiente();
    });

    return await modal.present();
  }
  presentModalRet() {
    this.router.navigate([`withdraw-balance`]);
  }
   // Función para traducir TypeOrigen
   traducirTypeOrigen(typeOrigen: string): string {
    switch (typeOrigen.toUpperCase()) {
      case 'EFECTIVO':
        return this.translate.instant('EFECTIVO');
      case 'TRANSFERENCIA':
        return this.translate.instant('TRANSFERENCIA');
      case 'TARJETA':
        return this.translate.instant('TARJETA');
      default:
        return typeOrigen; // Si no hay traducción, devuelve el valor original
    }
  }

  // Función para traducir Status.Name
traducirStatusName(statusName: string): string {
  switch (statusName.toUpperCase()) {
    case 'CANCELADO':
      return this.translate.instant('CANCELADO');
    case 'EN PROCESO':
      return this.translate.instant('EN_PROCESO');
    case 'COMPLETADA':
      return this.translate.instant('COMPLETADA');
    case 'REFERENCIA DE PAGAO GENERADA':
      return this.translate.instant('REFERENCIA_DE_PAGO_GENERADA');
    default:
      return statusName; // Si no hay traducción, devuelve el valor original  {{item.TypeOrigenRechargue.TypeOrigen}}   {{item.Status.Name}}
  }
}



}

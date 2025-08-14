import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { WalletService } from '../../services/wallet.service';
import { ModalController } from '@ionic/angular';
import { CreatePinPage } from '../../create-pin/create-pin.page';
import { UtilService } from '../../services/util.service';
import { ShippingAddressModelPage } from '../../../app/about-me/shipping-address-model/shipping-address-model.page';

@Component({
  selector: 'app-wallet',
  templateUrl: './wallet.page.html',
  styleUrls: ['./wallet.page.scss'],
})
export class WalletPage implements OnInit {
  slidesItems;
  balance: number = 0;
  loading: boolean = true;

  constructor(
    private util: UtilService,
    private router: Router,
    private location: Location,
    private wallet: WalletService,
    private modalController: ModalController
  ) {
    this.slidesItems = [
      'assets/chat/wallet/banner1.png',
      'assets/chat/wallet/banner1.png',
      'assets/chat/wallet/banner1.png',
    ];
  }

  ngOnInit() {}

  ionViewWillEnter() {
    this.getSaldo();
    /*
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
    } else {
      this.getCode();
    }
    this.wallet.acreditPayments().subscribe((res: any) => {});
    */
  }

  goBack() {
    this.location.back();
  }

  async getSaldo() {
    const data =JSON.parse(localStorage.getItem('UserProfile'));
    const id=data.WalletId;
    console.log("id: "+id)
    await this.wallet.getBalance(id).subscribe(
      (res: any) => {
        console.log(res);
        if (res.isSuccess) {
          this.balance = res.result;
        }
      },
      (error) => {}
    );
  }

  async getCode() {
    const data = {
      id: localStorage.getItem('uid'),
    };
    await this.wallet.hasPin(data).subscribe(
      (res: any) => {
        if (!res) {
          this.createPin();
        }
      },
      (error) => {}
    );
  }

  async createPin() {
    const modal = await this.modalController.create({
      component: CreatePinPage,
    });

    modal.onDidDismiss().then((data) => {});

    return await modal.present();
  }

  gotoWallet() {
    /*
    this.router.navigate([`tabs/wallet`]);
    */
  }

  gotoTransferencia() {
    
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else if (localStorage.getItem('UserProfile') == null) {
      this.util.presentToast(
        'Debes completar tu perfil para acceder a esta función'
      );
      return;
    } else {
      this.router.navigate([`transferencia`]);
    }
    
  }

  gotoMonedero() {
    
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else if (localStorage.getItem('UserProfile') == null) {
      this.util.presentToast(
        'Debes completar tu perfil para acceder a esta función'
      );
      return;
    } else {
      this.router.navigate([`monedero`]);
    }
    
  }

  gotoHistory() {
    
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else if (localStorage.getItem('UserProfile') == null) {
      this.util.presentToast(
        'Debes completar tu perfil para acceder a esta función'
      );
      return;
    } else {
      this.router.navigate([`history`]);
    }
    
  }

  gotoSettings() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else {
      this.router.navigate(['settings']);
    }
  }

  goSells(i) {
    if (i == 1) {
      this.router.navigate([`sells/compras`]);
    }
    if (i == 2) {
      this.router.navigate([`sells/ventas`]);
    }
  }

  goBuyOffers() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else {
      if (localStorage.getItem('perfilid') == null) {
        this.util.presentToast(
          'Debes completar tu perfil para acceder a esta función'
        );
        return;
      }
      this.router.navigate([`offers/enviadas`]);
    }
  }

  presentModalRet() {
    this.router.navigate([`withdraw-balance`]);
  }

  recargar() {
    this.router.navigate([`balance`]);
  }

  goToTransfer() {
    this.router.navigate([`transfer`]);
  }

  async presentModalDir() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.gotoSesion();
    } else {
      if (localStorage.getItem('perfilid') == null) {
        this.util.presentToast(
          'Debes completar tu perfil para acceder a esta función'
        );
        return;
      }
      const modal = await this.modalController.create({
        component: ShippingAddressModelPage,
      });
      return await modal.present();
    }
  }

  gotoSesion() {
    this.router.navigate(['authentication']);
  }

  gotoAddcard() {
    this.router.navigate([`my-cards`]);
  }

  gotoBankAccount() {
    this.router.navigate([`bankaccounts-list`]);
  }

  goToRequestStore() {
    this.router.navigate([`list-req-store`]);
  }

  openMyQR() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else {
      if (localStorage.getItem('perfilid') == null) {
        this.util.presentToast(
          'Debes completar tu perfil para acceder a esta función'
        );
        return;
      }
      this.router.navigate([`qr-generate`]);
    }
  }

  chatSupport() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.gotoSesion();
    } else {
      if (localStorage.getItem('perfilid') == null) {
        this.util.presentToast(
          'Debes completar tu perfil para acceder a esta función'
        );
        return;
      }
      this.router.navigate([
        `chat/one-chat/` + uid + `/4a001268-3127-4ab7-bb16-a4f93931f705`,
      ]);
    }
  }

  goToContacts() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else {
      if (localStorage.getItem('perfilid') == null) {
        this.util.presentToast(
          'Debes completar tu perfil para acceder a esta función'
        );
        return;
      }
      this.router.navigate(['chat/contact-list']);
    }
  }
}

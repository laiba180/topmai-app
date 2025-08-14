import { Component, OnInit } from '@angular/core';
import { NavParams, ModalController, AlertController } from '@ionic/angular';
import { PublicationService } from '../../services/publication.service';
import { WalletService } from '../../services/wallet.service';
import { UtilService } from '../../services/util.service';
import { ConfirmPinPage } from '../confirm-pin/confirm-pin.page';
import { CreatePinPage } from '../../create-pin/create-pin.page';

@Component({
  selector: 'app-modal-select-pay',
  templateUrl: './modal-select-pay.page.html',
  styleUrls: ['./modal-select-pay.page.scss'],
})
export class   ModalSelectPayPage implements OnInit {

  types: any = [];
  methodPay: any;
  offer: any;
  balance = 0;
  insuficiente = false;
  commissions = 0;

  constructor(
    private publicationService: PublicationService,
    private navparam: NavParams,
    private modalController: ModalController,
    private wallet: WalletService,
    private util: UtilService,
    private alertController: AlertController
  ) {
    this.offer = navparam.get('data');
    if (this.offer.TotalOffered) {
      this.commissions = this.offer.TotalWithCommission - this.offer.TotalOffered;
    }
  }

  ngOnInit() {
    this.getPayments();
    this.getSaldo();
  }

  async getSaldo() {
    const data =JSON.parse(localStorage.getItem('UserProfile'));
    const id=data.WalletId;
    await this.wallet.getBalance(id).subscribe((res: any) => {
      console.log("dinero");

      console.log(res.result);
      console.log("dinero");

      this.balance = res.result;
      if (this.offer.TotalWithCommission > this.balance) {
        this.insuficiente = true;
      }
    }, error => {
      console.log(error);
    });
  }



  async getPayments() {
    await this.publicationService.getPayments().subscribe(
      (res: any) => {
        this.types = res;
        if (this.offer.WithShippment) {
          this.methodPay = this.types.filter(x => x.Name == 'Normal')[0].id;
        } else {
          this.methodPay = this.types.filter(x => x.Name == 'Instantaneo')[0].id;
        }
      }, (err: any) => {
        console.log(err);
      }, () => {

      }
    );
  }

  dismiss() {
    // using the injected ModalController this page
    // can "dismiss" itself and optionally pass back data
    this.modalController.dismiss({
      dismissed: false
    });
  }

  confirmPayments() {
    const data = {
      sellRequestId: this.offer.Id,
      userId: localStorage.getItem('uid'),
      paymentMethodId: Number(this.methodPay)
    };
    console.log("data");
    console.log(data);

    console.log("data");

    this.util.loading18segundos('Enviando solicitud de pago...');
    this.publicationService.confirmSellOffer(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Oferta pagada con éxito');
        this.modalController.dismiss({
          dismissed: true
        });
      }, (err: any) => {
        this.util.closeLoading();
        console.log(err);
        this.presentAlert(err.error.error);
      }, () => {
      }
    );
  }

  async presentAlert(error) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adver',
      mode: 'ios',
      message: error,
      buttons: ['OK'],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  async getCode() {
    if(!this.insuficiente){
      const data = {
        id: localStorage.getItem('uid')
      };
      await this.wallet.hasPin(data).subscribe((res: any) => {
        if (res) {
          this.validMovement();
        } else {
          this.createPin();
        }
      }, error => {
      });

    }else{
      this.presentAlert("Saldo insuficiente");


    }
    
  }

  async createPin() {
    const modal = await this.modalController.create({
      component: CreatePinPage,
    });

    modal.onDidDismiss().then((data) => {

    });

    return await modal.present();
  }

  async validMovement() {
    const modal = await this.modalController.create({
      component: ConfirmPinPage,
      componentProps: { data: this.offer.totalWithCommission },
      cssClass: 'my-model-class-pin'
    });
    modal.onDidDismiss().then((data) => {
      if (data.data.dismissed) {
        this.confirmPayments();
      }
    });
    return await modal.present();
  }

}

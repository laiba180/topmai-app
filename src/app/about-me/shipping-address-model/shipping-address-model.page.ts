import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ConfirmationPopoverPage } from '../confirmation-popover/confirmation-popover.page';
import { PublicationService } from '../../services/publication.service';
import { UtilService } from '../../services/util.service';

@Component({
  selector: 'app-shipping-address-model',
  templateUrl: './shipping-address-model.page.html',
  styleUrls: ['./shipping-address-model.page.scss'],
})
export class ShippingAddressModelPage implements OnInit {

  address: any = [];
  selectedValue: any;
  showDir = false;

  constructor(
    public modalController: ModalController,
    private service: PublicationService,
    private util: UtilService
  ) {

  }

  ngOnInit() {
    this.getAdress();
  }

  getAdress() {
    const id = localStorage.getItem('uid');
    const data = {
      id
    };
    this.service.getAddress(data).subscribe((res: any) => {
      console.log("direccion");
      console.log(res);
      console.log("direccion");

      this.address = res;
      for (let i = 0; i < this.address.length; ++i) {
        if (this.address[i].Active) {
          this.selectedValue = this.address[i].Id;
        }
      }
      if (this.address.length == 0) {
        this.showDir = true;
      }
    }, error => {
      this.util.presentToast(error?.error?.error);
    });
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: true
    });
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: ConfirmationPopoverPage,
    });
    modal.onDidDismiss().then((data) => {
      if (data.data.dismissed) {
        this.getAdress();
      }
    });
    return await modal.present();
  }

  checkValue(ev) {
    this.setPred(ev.detail.value);
  }


  setPred(id) {
    const data = {
      id,
      active: true
    };
    this.util.loading18segundos('');
    this.service.editAddress(data).subscribe((res: any) => {
      this.util.closeLoading();
    }, error => {
      this.util.closeLoading();
      this.util.presentToast(error?.error?.error);
    });
  }


}

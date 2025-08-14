import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams, IonInput } from '@ionic/angular';
import { ChatService } from '../../services/chat.service';
import { UtilService } from '../../services/util.service';

@Component({
  selector: 'app-modal-offer-option',
  templateUrl: './modal-offer-option.page.html',
  styleUrls: ['./modal-offer-option.page.scss'],
})
export class ModalOfferOptionPage implements OnInit {

  data: any;
  tracking = '';
  trackingOptions: any[] = [];
  selectedOption: string = ''; // Variable para almacenar la opción seleccionada
  
  constructor(
    private nav: NavParams,
    public modalController: ModalController,
    private chatServ: ChatService,
    private util: UtilService,
  ) {
    this.data = nav.get('data');
    console.log(this.data);
  }

  ngOnInit() {
    const data={}
    this.chatServ.getCouriers(data).subscribe(
      (res: any) => {
        if (res.meta.code === 200) {
          // Aplanar el array de sub-arrays
          this.trackingOptions = [].concat(...res.data.filter(option => option.courier_country_iso2 === 'MX'));
          
        }
        console.log(this.trackingOptions);
      }, (err: any) => {
        this.util.presentToast(err.error.error);

        console.log(err);
      });
  }


  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }

  editSell() {
    if (this.tracking != '' && this.selectedOption!='') {
      const data = {
        carrier: '',
        trackingCode: this.tracking,
        curierCode:this.selectedOption
      };
      this.util.loading18segundos('Enviando información...');
      this.updateSell();

      /*this.chatServ.createTracker(data).subscribe(
        (res: any) => {
          console.log(res);
          this.updateSell();
        }, (err: any) => {
          this.util.presentToast(err.error.error);

          console.log(err);
        });
        */

    } else {
      if(this.tracking==""){  
        this.util.presentToast('Ingresa un número de tracking');

      }
      if(this.selectedOption==""){  
        this.util.presentToast('Seleccione un courier');

      }

    }

  }

  updateSell() {
    const data = {
      id: this.data.SellId,
      shippingCode: this.tracking,
      curierCode:this.selectedOption

    };
    this.chatServ.editSell(data).subscribe(
      (res: any) => {
        console.log(res);
        this.util.presentToast("Codigo de rastreo añadido exitosamente");

        this.util.closeLoading();
        this.modalController.dismiss({
          dismissed: true
        });
      }, (err: any) => {
      });
  }

}

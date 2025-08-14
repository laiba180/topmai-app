import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams, IonInput } from '@ionic/angular';
import { ChatService } from '../../services/chat.service';
import { UtilService } from '../../services/util.service';

@Component({
  selector: 'app-modal-tracking',
  templateUrl: './modal-tracking.page.html',
  styleUrls: ['./modal-tracking.page.scss'],
})
export class ModalTrackingPage implements OnInit {
  data: any;
  dataT: any;
  tracking = '';
  status: any = [];
  actualStatus = '';
  courier: any = 'DHL'; // Ejemplo: nombre del courier
  codigo: any = '123456789'; // Ejemplo: código de rastreo
  courierUrls: { [key: string]: string } = {
    "dhl": 'https://www.dhl.com/mx-en/home/tracking.html',
    "fedex": 'https://www.fedex.com/es-mx/tracking.html',
    "ups": 'https://www.ups.com/track?loc=en_MX',
    "correos-mexico": "https://www.correosdemexico.gob.mx/SSLServicios/SeguimientoEnvio/seguimientoportal2.aspx",
    "Estafeta":"https://www.estafeta.com/rastrear-envio",
    "jt-express":"https://www.jtexpress.mx/trajectoryQuery"

  };
  constructor(
    private nav: NavParams,
    public modalController: ModalController,
    private chatServ: ChatService,
    private util: UtilService
  ) {
    this.data = nav.get('data');
    console.log(this.data);
  }

  ngOnInit() {
    this.editSell();
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: false,
    });
  }

  copyId() {
    // this.clipboard.copy(this.data.shippingCode);
    this.util.presentToast('Tracking copiado en portapapeles');
  }

  editSell() {
    const data = {
      trackingCode: this.data.ShippingCode,
      courierCode: this.data.CourierCode
    };
    this.courier=this.data.CourierCode;
    this.codigo=this.data.ShippingCode;
    console.log(data);
    /*
    this.util.loading18segundos('Obteniendo información de envío...');
    this.chatServ.getTracker(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        console.log(res);
        this.dataT = res.data; // La información completa del seguimiento
        this.status = res.data.origin_info.trackinfo; // El historial de seguimiento desde el origen
        this.actualStatus = res.data.delivery_status; // El estado actual de la entrega

        console.log(this.status);
      },
      (err: any) => {
        console.log(err);
      }
    );
    */
  }
  getTrackingUrl(): string {
    return this.courierUrls[this.courier] ? this.courierUrls[this.courier]  : '';
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      // Notifica al usuario que el texto ha sido copiado
      this.util.presentToast('Texto copiado al portapapeles');

      console.log('Texto copiado al portapapeles');
    }).catch(err => {
      console.log('Error al copiar el texto');

      console.error('Error al copiar el texto: ', err);
    });
  }
  
}

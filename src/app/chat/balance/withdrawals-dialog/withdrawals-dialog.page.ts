import { Component, OnInit } from '@angular/core';
import {
  ActionSheetController,
  AlertController,
  ModalController,
  NavParams,
} from '@ionic/angular';
import { UtilService } from 'src/app/services/util.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { WalletService } from '../../../services/wallet.service';
import { ImageService } from 'src/app/services/profile/image.service';
import { Image } from '../../../models/image.model';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-withdrawals-dialog',
  templateUrl: './withdrawals-dialog.page.html',
  styleUrls: ['./withdrawals-dialog.page.scss'],
})
export class WithdrawalsDialogPage implements OnInit {
  data: any;
  select = false;
  photo: any = null;
  actionSheet: any;
  photoUrl: any;

  constructor(
    public modalController: ModalController,
    public nav: NavParams,
    private actionSheetController: ActionSheetController,
    private util: UtilService,
    private wallet: WalletService,
    private alertController: AlertController,
    private imageService: ImageService,
    private translate: TranslateService
  ) {
    this.data = nav.get('data');
    console.log(this.data);
  }

  ngOnInit() {}

  dismiss() {
    this.modalController.dismiss({
      dismissed: true,
    });
  }

  async presentActionSheetPhoto(event) {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: this.translate.instant('CAMARA'),
          icon: 'camera-outline',
          handler: () => {
            console.log('Delete clicked');
            this.takeCamera(event);
          },
        },
        {
          text: this.translate.instant('GALERIA'),
          icon: 'images-outline',
          handler: () => {
            document.getElementById('filesx2').click();
          },
        },
        {
          text: this.translate.instant('CANCELAR'),
          icon: 'close',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          },
        },
      ],
    });
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }

  async takeCamera(event) {
    const image = await Camera.getPhoto({
      quality: 60,
      allowEditing: false,
      source: CameraSource.Camera,
      resultType: CameraResultType.Base64,
    });

    const imageUrl =
      'data:image/' + image.format + ';base64,' + image.base64String;
    const imageServe = this.util.readAsBase64(image);

    this.photoUrl = imageServe;
    this.photo = imageUrl;
  }

  takePicture2(event) {
    this.actionSheet.dismiss();

    const input = event.target.files[0];
    var reader = new FileReader();

    reader.onload = (event: any) => {
      this.photo = event.target.result;
      const file: File = input;
      this.photoUrl = file;
    };

    reader.readAsDataURL(event.target.files[0]);
  }

  sendPayment() {
    if(!this.photoUrl){
      const toastMessage = this.translate.instant('TIENE_QUE_SUBIR_EL_COMPROBANTE_DE_PAGO');
      this.util.presentToast(toastMessage);

    }else{

    
    const data = {
      paymentReference: this.data.PaymentReference,
      evidencia: this.photoUrl,
      imageid: null
    };
    
    this.imageService.generateUrl(data.evidencia).subscribe(
      x => {
        console.log("x");
        console.log(x);
        console.log("x");
  
        // Asignar el id de la imagen
        data.imageid = x.value.id;
        data.evidencia=x.value.urlImage;
        // Solo ejecutamos la lógica de confirmación después de que `data.imageid` esté disponible
        if (data.evidencia && data.imageid) {
          this.wallet.confirmPaymentReference(data).subscribe(
            (res: any) => {
              const successMessage = this.translate.instant('COMPROBANTE_ENVIADO');
              this.util.presentToast(successMessage);
              this.data.Status.Name = 'En Proceso';
            },
            (error) => {
              console.log(error);
              this.util.presentToast(error?.error?.error);
            }
          );
        } else {
          const toastMessage = this.translate.instant('TIENE_QUE_SUBIR_EL_COMPROBANTE_DE_PAGO');
          this.util.presentToast(toastMessage);
        }
      },
      error => {
        this.util.presentToast(error?.error?.error);
      }
    );
  
    const formData = new FormData();
    formData.append('Evidencia', this.photoUrl);
    formData.append('PaymentReference', this.data.PaymentReference);
    console.log("data antes del if:");
    console.log(data);
  }
  }
  
  cancelPayment() {

    this.wallet.deleteTransaction(this.data.Id).subscribe(
      (res: any) => {
        
        const cancelMessage = this.translate.instant('TRANSACCION_CANCELADA_CON_EXITO');
        this.util.presentToast(cancelMessage);
        this.data.Status.Name = 'Cancelado';
      },
      (error) => {
        console.log(error);
        this.util.presentToast(error?.error?.error);
      }
    );
  }

  async presentAlertSell() {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverS',
      mode: 'ios',
      message: this.translate.instant('DESEA_CANCELAR_LA_TRANSACCION'),
      buttons: [
        {
          text: this.translate.instant('CANCELAR'),
          role: 'cancel',
          cssClass: 'secondary', 
          handler: (blah) => {
            console.log('Confirm Cancel: blah');
          },
        },
        {
          text: this.translate.instant('SI'),
          handler: () => {
            this.cancelPayment();
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }
    // Método para traducir el estado
    traducirEstado(estado: string): string {
      switch (estado) {
        case 'Cancelado':
          return this.translate.instant('CANCELADO');
        case 'Referencia de Pagao Generada':
          return this.translate.instant('REFERENCIA_DE_PAGO_GENERADA');
        default:
          return estado; // Si no hay traducción, devuelve el valor original
      }
    }
  
    // Método para traducir el tipo de origen
    traducirTipoOrigen(tipo: string): string {
      switch (tipo) {
        case 'Efectivo':
          return this.translate.instant('EFECTIVO');
        case 'Tarjeta':
          return this.translate.instant('TARJETA');
        case 'Transferencia':
          return this.translate.instant('TRANSFERENCIA');
        default:
          return tipo; // Si no hay traducción, devuelve el valor original
      }
    }
  
    // Método para traducir la observación
    traducirObservacion(observacion: string): string {
      switch (observacion) {
        case 'Se genera Referencia de pago':
          return this.translate.instant('OBSERVACION_RECARGA');
        default:
          return observacion; // Si no hay traducción, devuelve el valor original
      }
    }
  
  
  
}

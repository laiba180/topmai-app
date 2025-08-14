import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { WalletService } from '../../../services/wallet.service';
import { AlertController } from '@ionic/angular';
import { ApiService } from 'src/app/services/api.service';
import { UtilService } from 'src/app/services/util.service';
import { Router } from '@angular/router';
import { GlobalEventService } from 'src/app/services/global-event.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
})
export class HistoryPage implements OnInit {

  chatsList: Array<any>;
  selectFilter: string = '1';
  movements: Array<any> = [];
  payments: Array<any>;
  dateSelect = new Date().toISOString();
  id: any;

  movementsAux = [];
  loaded: boolean = false;
  user: any = {
    fullName: ''
  }

  constructor(
    private location: Location,
    private wallet: WalletService,
    private alertController: AlertController,
    private api: ApiService,
    private utils: UtilService,
    private router: Router,
    public event: GlobalEventService,
    private translate: TranslateService

  ) {
    this.id = localStorage.getItem('uid');
    this.user = JSON.parse(localStorage.getItem('UserProfile'));
    this.user.fullName = this.user.FullName;
  }

  ngOnInit() {
    this.getTransaction();
  }

  goBack() {
    this.location.back();
  }

  async cancelMovement(movementId) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverS',
      mode: 'ios',
      message: `
      <ion-icon name="warning-outline"></ion-icon>
      ${this.translate.instant('CANCELAR_SOLICITUD_MOVIMIENTO')}
      <br><br>
      ${this.translate.instant('ESTAS_SEGURO_CANCELAR')}
      <br>
      ${this.translate.instant('ACCION_NO_DESHACER')}
      <br>
      ${this.translate.instant('CANCELACION_SOLO_INGRESO')}
    `,
      buttons: [
        {

          text: this.translate.instant('VOLVER'),
          role: 'cancel',
          cssClass: 'secondary',
          handler: (x) => {
          }
        }, {

          text: this.translate.instant('VOLVER'),
          handler: () => {
            console.log('Confirm Okay');
            let data = {
              id: movementId
            }
            this.api.cancelMovement(data).subscribe((res: any) => {
              this.getTransaction();

            }, (err) => {
              this.utils.presentToast(err.error.error);
            }

            );
          }
        }
      ]
    });
    alert.present();
  }

  filterBy(option) {
    this.selectFilter = option;
    // Obtener las traducciones de los nombres de los métodos de pago
    const recargaWallet = this.translate.instant('RECARGA_WALLET');
    const retiro = this.translate.instant('RETIRO');
    const normal = this.translate.instant('NORMAL');
    const instantaneo = this.translate.instant('INSTANTANEO');
    if (option == '1') {
      this.movements = this.movementsAux;
    } else if (option == '2') {
      this.movements = this.movementsAux.filter(x => x.IdPaymentMethodsNavigation.Name == recargaWallet);
    } else if (option == '3') {
      this.movements = this.movementsAux.filter(x => x.IdPaymentMethodsNavigation.Name == retiro);
    } else if (option == '4') {
      this.movements = this.movementsAux.filter(x => x.IdPaymentMethodsNavigation.Name == normal || x.IdPaymentMethodsNavigation.Name == instantaneo );
    }
  }

  async getTransaction() {
    const data = JSON.parse(localStorage.getItem('UserProfile'));
    const id = data.WalletId;


    await this.wallet.getAllTransactionsByWallet(id).subscribe((res: any) => {
      console.log(res);
      if (res.isSuccess) {
        this.movements = res.result;
        this.movementsAux = this.movements;
      }
    }, error => {
    });
  }
  traducirEstado(estado: string): string {
    switch (estado) {
      case 'Completada':
        return this.translate.instant('COMPLETADA');
      case 'Aprobado':
        return this.translate.instant('APROBADO');
      default:
        return estado; // Si no hay traducción, devuelve el valor original
    }
  }
  openDetail(id) {
    this.router.navigate([`transaction-detail/${id}`]);
  }
}

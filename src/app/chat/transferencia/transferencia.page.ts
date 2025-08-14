import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { Location } from '@angular/common';
import { ModalController } from '@ionic/angular';
import { PopupModelPage } from './popup-model/popup-model.page';
// import * as JsBarcode from "JsBarcode";
import { Router } from '@angular/router';
import { UtilService } from '../../services/util.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-transferencia',
  templateUrl: './transferencia.page.html',
  styleUrls: ['./transferencia.page.scss'],
})
export class TransferenciaPage implements OnInit, AfterViewInit {
  codeGenerate = '';
  infoperfiltoview: any;
  imageProfile: any = '';
  uid: any;
  margin: number = 2;

  @ViewChild('barcode') barcodes: ElementRef;

  constructor(
    private location: Location,
    public modalController: ModalController,
    private util: UtilService,
    private router: Router,
    public api: ApiService
  ) {}

  goBack() {
    this.location.back();
  }

  async presentModal() {
    const modal = await this.modalController.create({
      component: PopupModelPage,
    });
    return await modal.present();
  }

  ngOnInit() {
    this.uid = localStorage.getItem('uid');
    this.funcionverificarperfil();
  }

  funcionverificarperfil() {
    const profile = JSON.parse(localStorage.getItem('UserProfile'));

    if (profile != null && profile != 'undefined') {
      this.infoperfiltoview = profile;
      console.log(this.infoperfiltoview);
    }
  }

  ngAfterViewInit(): void {
    this.uid = localStorage.getItem('uid');
    if (this.uid) {
      this.codeGenerate = this.uid;
      /* JsBarcode(this.barcodes.nativeElement, this.uid, {
        displayValue: false
      });*/
    }
  }

  sendTransfer() {
    console.log('entro');
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else if (localStorage.getItem('UserProfile') == null) {
      this.util.presentToast(
        'Debes completar tu perfil para acceder a esta función'
      );
    } else {
      this.router.navigate([`transfer`]);
    }
  }

  sendQR() {
    this.router.navigate([`qr-send`]);
  }
}

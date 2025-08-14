import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import { ContactsService } from '../../../services/contacts.service';
import { NavController, AlertController } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { UtilService } from '../../../services/util.service';
import { GlobalEventService } from '../../../services/global-event.service';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import jsQR from 'jsqr';
import { SplashScreen } from '@capacitor/splash-screen';

@Component({
  selector: 'app-qr-send',
  templateUrl: './qr-send.page.html',
  styleUrls: ['./qr-send.page.scss'],
})
export class QrSendPage implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: false }) canvas: ElementRef;

  result = null;
  scanActive = false;

  canvasElement: any;
  canvasContext: any;

  constructor(
    private contact: ContactsService,
    public nav: NavController,
    private alertController: AlertController,
    private util: UtilService,
    private location: Location,
    public event: GlobalEventService,
    private detect: ChangeDetectorRef,
    private router: Router
  ) {
    

  }

  ngOnInit() {
    SplashScreen.hide().then(() => console.log(`Splashscreen hidden`));
    SplashScreen.hide().then(() => console.log(`Splashscreen hidden`));

  }

  ngAfterViewInit() {
    BarcodeScanner.prepare();
    this.starScan();
    this.canvasElement = this.canvas.nativeElement;
    this.canvasContext = this.canvasElement.getContext('2d');
  }

  ionViewDidload() {
    this.canvasElement = this.canvas.nativeElement;
    this.canvasContext = this.canvasElement.getContext('2d');
  }

  ngOnDestroy() {
    BarcodeScanner.stopScan();
  }

  async starScan() {
    const allowed = await this.checkPermission();
    if (allowed) {
      this.scanActive = true;
      const result = await BarcodeScanner.startScan();
      if (result.hasContent) {
        this.result = result.content;
        this.scanActive = false;
        this.transfer(this.result);
      }
    }
  }

  async checkPermission() {
    return new Promise(async (resolve, reject) => {
      const status = await BarcodeScanner.checkPermission({ force: true });
      if (status.granted) {
        resolve(true);
      } else if (status.denied) {
        const alert = await this.alertController.create({
          header: 'No autorizaste el permiso',
          message: 'Por favor, otorga acceso a tu cámara en tu configuración',
          buttons: [
            {
              text: 'No',
              role: 'cancel',
              handler: (blah) => {
                console.log('Confirm Cancel: blah');
              },
            },
            {
              text: 'Abrir Configuración',
              handler: () => {
                BarcodeScanner.openAppSettings();
                resolve(false);
              },
            },
          ],
        });
        await alert.present();
      } else {
        resolve(false);
      }
    });
  }

  handleFile(event) {
    const file = event.target.files.item(0);
    const img = new Image();
    console.log(img);
    img.onload = () => {
      this.canvasContext.drawImage(
        img,
        0,
        0,
        this.canvasElement.width,
        this.canvasElement.height
      );
      const imageData = this.canvasContext.getImageData(
        0,
        0,
        this.canvasElement.width,
        this.canvasElement.height
      );
      this.detect.detectChanges();
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code) {
        this.transfer(code.data);
      } else {
        this.util.presentToast('Código QR no detectado, inténtelo de nuevo');
      }
    };
    img.src = URL.createObjectURL(file);
  }

  async transfer(ids) {
    this.router.navigate(['transfer-detail', ids]);
  }

  stopScanner() {
    BarcodeScanner.stopScan();
    this.scanActive = false;
  }

  goBack() {
    this.stopScanner();
    this.location.back();
  }

  goBack1() {
    this.stopScanner();
    this.nav.navigateBack('chat/contact-list');
  }

  openMyQR() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.nav.navigateForward('authentication');
    } else {
      this.nav.navigateForward(`qr-generate`);
    }
  }
}

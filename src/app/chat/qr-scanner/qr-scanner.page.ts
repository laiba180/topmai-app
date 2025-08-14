import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import { ContactsService } from '../../services/contacts.service';
import { NavController, AlertController } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { UtilService } from '../../services/util.service';
import { GlobalEventService } from '../../services/global-event.service';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { SplashScreen } from '@capacitor/splash-screen';

import jsQR from 'jsqr';
import * as _ from 'lodash';

@Component({
  selector: 'app-qr-scanner',
  templateUrl: './qr-scanner.page.html',
  styleUrls: ['./qr-scanner.page.scss'],
})
export class QrScannerPage implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: false }) canvas: ElementRef;

  result = null;
  scanActive = false;
  items: Array<any> = [];

  canvasElement: any;
  canvasContext: any;

  constructor(
    private router: Router,

    private contact: ContactsService,
    public nav: NavController,
    private alertController: AlertController,
    private util: UtilService,
    private location: Location,
    public event: GlobalEventService,
    private detect: ChangeDetectorRef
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
    SplashScreen.hide().then(() => console.log(`Splashscreen hidden`));
    const allowed = await this.checkPermission();
    if (allowed) {
      this.scanActive = true;
      const result = await BarcodeScanner.startScan();
      if (result.hasContent) {
        this.result = result.content;
        console.log("this.result");

        console.log(this.result);
        console.log("this.result");

        this.scanActive = false;
        this.addContacts(this.result);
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
        this.addContacts(code.data);
      } else {
        this.util.presentToast('Código QR no detectado, inténtelo de nuevo');
      }
    };
    img.src = URL.createObjectURL(file);
  }

  async addContacts(ids) {
    const data = {
      id: ids,
    };

    this.util.loading18segundos('Agregando contacto...');

    try {
      const res: any = await this.contact.addContacts(data).toPromise();
      console.log(res);
      this.util.closeLoading();
      this.event.publishSomeData({
        add: 'contact',
      });
      await this.goBack1(ids);
    } catch (err) {
      console.log(err);
      this.util.closeLoading();
      if (err.error && err.error.error && err.error.error === "El perfil ya tiene agregado al contacto") {
        await this.goBack1(ids);
      } else {
        this.starScan();
        if (err.error && err.error.error) {
          this.util.presentToast(err.error.error);
        } else {
          this.util.presentToast('Código QR no pertenece a Topmai');
        }
      }
    }
  }


  stopScanner() {
    BarcodeScanner.stopScan();
    this.scanActive = false;
  }

  goBack() {
    this.stopScanner();
    this.location.back();
  }

  async goBack1(item) {
    this.stopScanner();
    //this.nav.navigateBack('chat/contact-list');
    const data = {
      id: localStorage.getItem('uid')
    };
    console.log(data);
    await this.contact.getContacts(data).subscribe(
      (res: any) => {
        console.log(res);
        if (res.isSuccess) {
          this.items = res.result;
          console.log(this.items);
          let contacto;
          console.log(item);
          for (let i of this.items) {
            console.log(i);
            if (i.ContactProfileId == item) {
              contacto = i;
            }
          }
          const contactoEnviar={$implicit:contacto}
          console.log(contacto);
          this.router.navigate(['chat/profile', { data: JSON.stringify(contactoEnviar) }]);


        }

      }, (err: any) => {
        console.log(err);

      });


  }
  goBack2() {
    this.stopScanner();
    this.nav.navigateBack('chat/contact-list');
  }
  

  openMyQR() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.nav.navigateForward('authentication');
    } else {
      this.nav.navigateForward(`qr-generate`);
    }
  }
}

import { Component, OnInit } from '@angular/core';
import {
  NavParams,
  ModalController,
  ActionSheetController,
  AlertController,
} from '@ionic/angular';
import { ChatService } from '../../../services/chat.service';
import { ImageService } from 'src/app/services/profile/image.service';
import { Image } from '../../../models/image.model';
import { UtilService } from '../../../services/util.service';
import { Router, ActivatedRoute } from '@angular/router';
import { PublicationService } from '../../../services/publication.service';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-config-chat',
  templateUrl: './config-chat.page.html',
  styleUrls: ['./config-chat.page.scss'],
})
export class ConfigChatPage implements OnInit {

  profilePort: any = 'assets/back1.svg';
  nameUser = 'Usuario';
  profileImage = '';
  silence = false;
  upAlway = false;
  chatId: any = null;
  backgroundUrl: any = null;
  actionSheet: any;
  id: any;
  blockedUser = false;
  selectedDuration: any;

  constructor(
    public modalController: ModalController,
    public navparam: NavParams,
    private chatServ: ChatService,
    private imageService: ImageService,
    private util: UtilService,
    private actionSheetController: ActionSheetController,
    private alertController: AlertController,
    private router: Router,
    private publicationService: PublicationService,
    private translate: TranslateService

  ) {
    const user = this.navparam.get('user');
    
    this.profileImage = user.avatar;
    this.nameUser = user.name;
    this.chatId = this.navparam.get('chatId');
    this.id = this.navparam.get('id2');
    if (this.chatId != 0) {
      this.getConfig();
    }
  }

  ngOnInit() { }

  dismiss() {
    this.modalController.dismiss();
  }

  setSearch() {
    this.modalController.dismiss(1);
  }

  getConfig() {
    const data = {
      chatId: this.chatId,
      profileId: localStorage.getItem('uid'),
    };
    

    this.chatServ.getConfigChat(data).subscribe(
      (res: any) => {
        
        if (res) {
          this.silence = res.Silenced;
          this.upAlway = res.AlwaysUp;
          this.backgroundUrl = res.BackgroundUrl;
          this.blockedUser = res.Blocked;
        }
      },
      (error) => {
        
      }
    );
  }

  editConfig() {
    const data = {
      chatId: this.chatId,
      profileId: localStorage.getItem('uid'),
      silenced: this.silence,
      alwaysUp: this.upAlway,
      backgroundUrl: this.backgroundUrl,
    };
    if (data.chatId != 0) {
      this.chatServ.editChat(data).subscribe(
        (res: any) => {
          
         },
        (error) => {
          
        }
      );

    } else {
      this.util.presentToast(this.translate.instant('PRIMERO_ENVIE_MENSAJE'));

    }

  }

  editConfig1() {
    const data = {
      chatId: this.chatId,
      profileId: localStorage.getItem('uid'),
      silenced: this.silence,
      alwaysUp: this.upAlway,
      backgroundUrl: this.backgroundUrl,
    };
    if (data.chatId != 0) {
      this.chatServ.editChat(data).subscribe(
        (res: any) => {
          this.util.closeLoading();
          this.util.presentToast(this.translate.instant('FONDO_CHAT_ACTUALIZADO'));
          this.modalController.dismiss(2);
        },
        (error) => {
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
          
        }
      );
    } else {
      this.util.presentToast(this.translate.instant('PRIMERO_ENVIE_MENSAJE'));


    }


  }

  takePicture(event: any) {
    const input = <File>event.target.files[0];
    const reader = new FileReader();
    this.actionSheet.dismiss();
    reader.onload = (event: any) => {
      const imageMsg = event.target.result;
      this.sendPhotos(input);
    };

    reader.readAsDataURL(event.target.files[0]);
  }

  sendPhotos(file) {
    this.util.loading18segundos(this.translate.instant('ACTUALIZANDO_FONDO_CHAT'));
    this.imageService.generateUrl(file).subscribe(
      (x) => {
        const image = new Image();
        image.urlImage = x.value.urlImage;
        this.backgroundUrl = image.urlImage;
        this.editConfig1();
      },
      (error) => {
        this.util.closeLoading();
        this.util.presentToast(error?.error?.error);
      }
    );
  }

  async presentActionSheet() {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: this.translate.instant('CAMBIAR_FONDO'),
          icon: 'images-outline',
          handler: () => {
            
            document.getElementById('input_file').click();
          },
        },
        {
          text: this.translate.instant('RESTAURAR_FONDO'),
          icon: 'refresh-outline',
          handler: () => {
            
            this.backgroundUrl = 'none';
            this.util.loading18segundos(this.translate.instant('ACTUALIZANDO_FONDO_CHAT'));
            this.editConfig1();
          },
        },
        {
          text: this.translate.instant('CANCELAR'),
          icon: 'close',
          role: 'cancel',
          handler: () => {
            
          },
        },
      ],
    }); 
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();
    
  }

  clearAll() {
    const data = {
      chatId: this.chatId,
      profileId: localStorage.getItem('uid'),
    };
    this.util.loading18segundos(this.translate.instant('BORRANDO_HISTORIAL'));
    this.chatServ.clearChat(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('HISTORIAL_BORRADO'));
        this.modalController.dismiss(3);
      },
      (error) => {
        this.util.closeLoading();
        this.util.presentToast(error.error.value);
        
      }
    );
  }

  async presentAlertConfirm() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: this.translate.instant('REPORTAR_USUARIO'), 
        mode: 'ios',
        message: this.translate.instant('DESEA_REPORTAR_USUARIO')  + this.nameUser + '?',
        buttons: [
          {
            text: this.translate.instant('CANCELAR'),
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              
            },
          },
          {
            text: this.translate.instant('REPORTAR'),
            handler: () => {
              
              this.setReason();
            },
          },
        ],
      });
      await alert.present();
    }
  }

  async setReason() {
    this.util.presentToast(this.translate.instant('USUARIO_REPORTADO'));
    const data = {
      reasonId: '26064302-a819-4a10-9930-94efbbfc3d3b',
      publicationId: null,
      userToReportId: this.id,
      userId: localStorage.getItem('uid'),
      description: 'reporte',
    };
    this.util.loading18segundos(this.translate.instant('ENVIANDO_REPORTE'));
    await this.publicationService.complaintSet(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('USUARIO_REPORTADO'));
      },
      (error) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('ERROR_REPORTAR_USUARIO'));
      }
    );
  }

  async presentAlertConfirm1() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: 'Reportar Usuario',
        mode: 'ios',
        message: this.translate.instant('DESEA_BLOQUEAR_USUARIO')  + this.nameUser + '?',
        buttons: [
          {
            text: this.translate.instant('CANCELAR'),
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              
            },
          },
          {
            text: this.translate.instant('BLOQUEAR'),
            handler: () => {
              
              this.blockUser();
            },
          },
        ],
      });
      await alert.present();
    }
  }

  blockUser() {
    const data = {
      chatId: this.chatId,
      profileId: localStorage.getItem('uid'),
      blocked: true,
    };
    this.chatServ.editChat(data).subscribe(
      (res: any) => {
        
        this.util.presentToast(this.translate.instant('USUARIO_BLOQUEADO'));
      },
      (error) => {
        
      }
    );
  }

  async presentAlertConfirm2() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: this.translate.instant('DESBLOQUEAR_USUARIO'), 
        mode: 'ios',
        message: this.translate.instant('DESEA_DESBLOQUEAR_USUARIO')  +
          this.nameUser +
          '?',
        buttons: [
          {
            text: this.translate.instant('CANCELAR'),
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              
            },
          },
          {
            text: this.translate.instant('DESBLOQUEAR'),
            handler: () => {
              
              this.unblockUser();
            },
          },
        ],
      });
      await alert.present();
    }
  }

  unblockUser() {
    const data = {
      chatId: this.chatId,
      profileId: localStorage.getItem('uid'),
      blocked: false,
    };
    this.chatServ.editChat(data).subscribe(
      (res: any) => {
        
        this.util.presentToast(this.translate.instant('USUARIO_DESBLOQUEADO'));
      },
      (error) => {
        
      }
    );
  }
  async presentAlertConfirm3() {
    await this.checkAutoDeleteConfig();
        

    
        

    const alert = await this.alertController.create({
      header: 'Configura la auto-eliminación',
      inputs: [
        {
        name: 'duration',
        type: 'radio',
        label: 'No',
        value: 'never',
        checked: this.selectedDuration === 'never'
        },
        {
          name: 'duration',
          type: 'radio',
          label: '5 min',
          value: '5min',
          checked: this.selectedDuration === '5min'
        },
        {
          name: 'duration',
          type: 'radio',
          label: '1 Día',
          value: '1d',
          checked: this.selectedDuration === '1d'
        },
        {
          name: 'duration',
          type: 'radio',
          label: '1 Semana',
          value: '1w',
          checked: this.selectedDuration === '1w'
        },
        {
          name: 'duration',
          type: 'radio',
          label: '1 Mes',
          value: '1m',
          checked: this.selectedDuration === '1m'
        },
        {
          name: 'duration',
          type: 'radio',
          label: '1 Año',
          value: '1y',
          checked: this.selectedDuration === '1y'
        },
        {
          name: 'duration',
          type: 'radio',
          label: 'Personalizar',
          value: 'custom'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
        },
        {
          text: 'Aceptar',
          handler: (data) => {
            if (data === 'custom') {
              this.presentCustomOptionsAlert();
            } else if (data === 'never') {
              this.disableAutoDelete(); // 👈 Desactiva si elige "Nunca"
            } else {
              const milliseconds = this.convertShortValueToMilliseconds(data);
              this.setAutoDeleteTime(milliseconds);
            }
          }
        }
      ]
    });
  
    await alert.present();
  }
  
  // 👉 Si eligen Personalizar, sale este segundo Alert:
  async presentCustomOptionsAlert() {
    const customAlert = await this.alertController.create({
      header: 'Personaliza la auto-eliminación',
      inputs: [
        { type: 'radio', label: '1 Día', value: '1d' ,checked: this.selectedDuration === '1d'},
        { type: 'radio', label: '2 Días', value: '2d' ,checked: this.selectedDuration === '2d'},
        { type: 'radio', label: '3 Días', value: '3d',checked: this.selectedDuration === '3d' },
        { type: 'radio', label: '4 Días', value: '4d',checked: this.selectedDuration === '4d' },
        { type: 'radio', label: '5 Días', value: '5d',checked: this.selectedDuration === '5d' },
        { type: 'radio', label: '6 Días', value: '6d' ,checked: this.selectedDuration === '6d'},
        { type: 'radio', label: '1 Semana', value: '1w',checked: this.selectedDuration === '1w' },
        { type: 'radio', label: '2 Semanas', value: '2w' ,checked: this.selectedDuration === '2w'},
        { type: 'radio', label: '3 Semanas', value: '3w', checked: this.selectedDuration === '3w'},
        { type: 'radio', label: '1 Mes', value: '1m', checked: this.selectedDuration === '1m'},
        { type: 'radio', label: '2 Meses', value: '2m',checked: this.selectedDuration === '2m'},
        { type: 'radio', label: '3 Meses', value: '3m', checked: this.selectedDuration === '3m'},
        { type: 'radio', label: '4 Meses', value: '4m', checked: this.selectedDuration === '4m'},
        { type: 'radio', label: '5 Meses', value: '5m', checked: this.selectedDuration === '5m'},
        { type: 'radio', label: '6 Meses', value: '6m', checked: this.selectedDuration === '6m'},
        { type: 'radio', label: '1 Año', value: '1y',checked: this.selectedDuration === '1y' }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
        },
        {
          text: 'Aceptar',
          handler: (data) => {
            const milliseconds = this.convertShortValueToMilliseconds(data);
            this.setAutoDeleteTime(milliseconds);
          }
        }
      ]
    });
  
    await customAlert.present();
  }
  
  // 👉 Convertir el tipo '3d', '2w', etc. a milisegundos:
  convertShortValueToMilliseconds(value: string): number {
    const match = value.match(/^(\d+)(min|d|w|m|y)$/);
    if (!match) return 0;
  
    const amount = parseInt(match[1], 10);
    const unit = match[2];
  
    switch (unit) {
      case 'min': return amount * 60 * 1000;
      case 'd': return amount * 24 * 60 * 60 * 1000;
      case 'w': return amount * 7 * 24 * 60 * 60 * 1000;
      case 'm': return amount * 30 * 24 * 60 * 60 * 1000; // Aprox
      case 'y': return amount * 365 * 24 * 60 * 60 * 1000;
      default: return 0;
    }
  }
  convertMillisecondsToShortValue(milliseconds: number): string {
    const minutes = Math.floor(milliseconds / (60 * 1000));
    const days = Math.floor(milliseconds / (24 * 60 * 60 * 1000));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);
  
    if (years > 0) return `${years}y`;
    if (months > 0) return `${months}m`;
    if (weeks > 0) return `${weeks}w`;
    if (days > 0) return `${days}d`;
    if (minutes > 0) return `${minutes}min`;
    return 'never';
  }
  
  
  // 👉 Guardar la configuración de tiempo de autodelete:
  setAutoDeleteTime(milliseconds: number) {
    const nowLocal = new Date(); // Local time
    const nowUTC = new Date(nowLocal.getTime() - nowLocal.getTimezoneOffset() * 60000); // UTC
    const expiresAt = new Date(nowUTC.getTime() + milliseconds);
  
    const data = {
      chatId: this.chatId,
      autoDeleteEnabled: true,
      autoDeleteAfterSeconds: Math.floor(milliseconds / 1000),
      autoDeleteConfiguredAt: nowUTC.toISOString() // 👈 Esto es lo importante
    };
  
    this.chatServ.updateAutoDeleteSettings(data).subscribe(
  (res: any) => {
    

    // 👉 ACTUALIZA LA DURACIÓN ACTUAL
    this.selectedDuration = this.convertMillisecondsToShortValue(milliseconds);
  },
  (error) => {
    
  }
);

  }
  
  async checkAutoDeleteConfig() {
  try {
    const data = { chatId: this.chatId };
    const res: any = await firstValueFrom(this.chatServ.getAutoDeleteSettings(data));
    

    if (res && res.autoDeleteEnabled) {
      this.selectedDuration = this.convertMillisecondsToShortValue(res.autoDeleteAfterSeconds * 1000);
    } else {
      this.selectedDuration = 'never';
    }
    
  } catch (error) {
    
  }
}

  disableAutoDelete() {
  const data = {
    chatId: this.chatId,
    autoDeleteEnabled: false,
    autoDeleteAfterSeconds: 0,
    autoDeleteConfiguredAt: new Date().toISOString()
  };

  this.chatServ.updateAutoDeleteSettings(data).subscribe(
    (res: any) => {
      
      this.selectedDuration = 'never'; // Actualizar visualmente
    },
    (error) => {
      
    }
  );
}


}

import { Component, OnInit } from '@angular/core';
import {
  NavParams,
  LoadingController,
  Platform,
  ModalController,
  PopoverController,
  ToastController,
  NavController,
  ActionSheetController,
  AlertController,
} from '@ionic/angular';
import { UtilService } from 'src/app/services/util.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PublicationService } from './../services/publication.service';
import { ChatService } from './../services/chat.service';

@Component({
  selector: 'app-popover-post',
  templateUrl: './popover-post.page.html',
  styleUrls: ['./popover-post.page.scss'],
})
export class PopoverPostPage implements OnInit {
  data: any;
  iduser = localStorage.getItem('uid');
  constructor(
    private router: Router,
    private util: UtilService,
    private platform: Platform,
    private action: ActionSheetController,
    private alertController: AlertController,
    private nav: NavParams,
    private publicationService: PublicationService,
    private chatServ: ChatService,
    private popover: PopoverController
  ) {
    this.data = nav.get('data');
    console.log(this.data);
  }

  ngOnInit() { }

  async presentActionSheet() {
    const actionSheet = await this.action.create({
      header: '¿Cuál es el motivo de tu reporte?',
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: 'Es spam',
          handler: () => {
            console.log('Delete clicked');
          },
        },
        {
          text: 'Información falsa',
          handler: () => {
            this.presentAlertConfirm();
          },
        },
        {
          text: 'Información de la propiedad intelectual',
          handler: () => {
            this.presentAlertConfirm();
          },
        },
        {
          text: 'Lenguaje o imagen que incitan al odio',
          handler: () => {
            this.presentAlertConfirm();
          },
        },
        {
          text: 'Desnudos o actividad sexual',
          handler: () => {
            this.presentAlertConfirm();
          },
        },
        {
          text: 'Bullying o acoso',
          handler: () => {
            this.presentAlertConfirm();
          },
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
            this.popover.dismiss(1, '', '');
          },
        },
      ],
    });
    await actionSheet.present();

    const { role, data } = await actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role and data', role, data);
  }

  async presentAlertConfirm() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: 'Reportar Post',
        mode: 'ios',
        message: '¿Desea reportar este post?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              console.log('Confirm Cancel: blah');
              this.popover.dismiss(1, '', '');
            },
          },
          {
            text: 'Reportar',
            handler: () => {
              console.log('Confirm Okay');
              this.setReason();
            },
          },
        ],
      });
      await alert.present();
    }
  }

  async setReason() {
    const data = {
      reasonId: '26064302-a819-4a10-9930-94efbbfc3d3b',
      publicationId: null,
      userToReportId: this.data.publisherId,
      userId: localStorage.getItem('uid'),
      description: 'reporte',
    };
    this.util.loading18segundos('Enviando reporte...');
    await this.publicationService.complaintSet(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Post reportado con éxito');
        this.closePopover();
      },
      (error) => {
        this.util.closeLoading();
        this.util.presentToast('Ha ocurrido un error al reportar la post');
        this.closePopover();
      }
    );
  }

  closePopover() {
    this.popover.dismiss(0, '', '');
  }

  async presentAlertConfirm2() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid == 'undefined' || uid == 'false') {
      this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: 'Bloquear Usuario',
        mode: 'ios',
        message:
          '¿Desea bloquear al usuario: <strong>' +
          this.data.publisher.name +
          ' ' +
          this.data.publisher.lastName +
          '</strong>?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              console.log('Confirm Cancel: blah');
              this.closePopover();
            },
          },
          {
            text: 'Bloquear',
            handler: () => {
              console.log('Confirm Okay');
              this.verify();
            },
          },
        ],
      });
      await alert.present();
    }
  }

  verify() {
    const data = {
      uIdOne: localStorage.getItem('uid'),
      uIdTwo: this.data.publisherId,
      chatTypeId: 'bd1e43bc-195d-4945-8a4d-c9e659a5abe9',
    };
    this.chatServ.createChat(data).subscribe(
      (res: any) => {
        const id = res.value;
        this.editConfig(id);
      },
      (err: any) => {
        if (err.status == 400) {
          if (err.error.error.includes('El usuario debe completar el perfil')) {
            this.util.presentAlertPerfil();
          } else {
            localStorage.removeItem('uid');
            this.router.navigate(['/authentication']);
          }
        } else {
          this.util.presentToast(err.error.error);
        }
      }
    );
  }

  editConfig(chatId) {
    const data = {
      chatId,
      profileId: localStorage.getItem('uid'),
      blocked: true,
    };
    this.chatServ.editChat(data).subscribe(
      (res: any) => {
        console.log(data);
        this.util.presentToast('Usuario bloqueado con éxito');
        this.closePopover();
      },
      (error) => {
        console.log('error.error.value:', error?.error?.error);
      }
    );
  }
  async presentDeleteConfirm() {
    const alert = await this.alertController.create({
      header: '¿Eliminar publicación?',
      message: 'Si eliminas esta publicación, no podrás restaurarla',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive', // hace que el botón sea rojo en iOS
          cssClass: 'alert-delete-button',
          handler: () => {
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'alert-cancel-button',
        },
      ],
    });
  
    await alert.present();
  }
  async presentDeleteActionSheet() {
    const actionSheet = await this.action.create({
      header: '¿Eliminar publicación?',
      subHeader: 'Si eliminas esta publicación, no podrás restaurarla',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive', // hace que se vea rojo
          handler: () => {
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
        },
      ],
    });
  
    await actionSheet.present();
  }
  async presentDeleteAlert() {
    const alert = await this.alertController.create({
      header: '¿Eliminar publicación?',
      message: 'Si eliminas esta publicación, no podrás restaurarla',
      cssClass: 'custom-delete-alert',
      mode: 'ios',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.popover.dismiss('eliminar'); // ✅ Cierra el popover y notifica al padre
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            this.popover.dismiss(1); // ✅ Cierra el popover sin eliminar
          }
        }
      ]
    });
  
    await alert.present();
  }
  
  
  
  
}
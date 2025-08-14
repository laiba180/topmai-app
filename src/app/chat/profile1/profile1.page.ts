import { Component, OnInit } from '@angular/core';
import { AlertController, LoadingController, Platform } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { ChatService } from '../../services/chat.service';
import { UtilService } from '../../services/util.service';
import { RedSocialService } from 'src/app/services/red-social.service';

@Component({
  selector: 'app-profile1',
  templateUrl: './profile1.page.html',
  styleUrls: ['./profile1.page.scss'],
})
export class Profile1Page implements OnInit {
  profile: any;
  profilePort: any = null;
  generos: any;
  paises: any;
  ultimoPost = {
    images: [],
  };
  iduser = localStorage.getItem('uid');
  esContacto = false;

  constructor(
    private router: Router,
    private location: Location,
    private route: ActivatedRoute,
    public api: ApiService,
    private util: UtilService,
    private chatServ: ChatService,
    public loadingController: LoadingController,
    private redSocialService: RedSocialService,
    private alertController: AlertController,
    private platform: Platform
  ) { }

  ngOnInit() {
    const data = this.route.snapshot.paramMap.get('data');

    const parsed = JSON.parse(data);
    this.profile = parsed?.$implicit || parsed;
    console.log(this.profile);

    // Determinar si es contacto
    this.esContacto = !!this.profile?.IdContact;

    // Solo cargar posts si es contacto
    if (this.esContacto && this.profile.ContactProfileId) {
      this.getPostByProfileId(this.profile.ContactProfileId);
    }

    this.profilePort = this.profile.UrlPrincipalImage || null;
    console.log(this.profilePort);


  
  }

  ionViewWillEnter() {
    
  }

  async getPostByProfileId(id) {
    const data = { id };
    await this.redSocialService
      .getPostByProfileId(data)
      .subscribe((res: any) => {
        if (res.length > 0) {
          this.ultimoPost.images = res[0].Images;
          console.log(this.ultimoPost);
        }
      });
  }

  goBack() {
    this.location.back();
  }

  gotoChat() {
    const data = {
      uIdOne: localStorage.getItem('uid'),
      uIdTwo: this.profile.ContactProfileId,
    };
    console.log(data);
    let id = 0;
    this.chatServ.verifyChat(data).subscribe(
      (res: any) => {
        console.log(res);
        if (res.result.Id) {
          id = res.result.Id;
        }
        this.router.navigate([
          `/chat/one-chat/${id}/${data.uIdTwo}`,
        ]);
      },
      (err: any) => {
        this.util.presentToast(err.error.error);
      }
    );
  }

  gotoMoment(id) {
    this.router.navigate(['/discovertwo', id]);
  }

  async presentAlertConfirm2() {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      void this.router.navigate(['authentication']);
    } else {
      const alert = await this.alertController.create({
        cssClass: 'my-custom-classA',
        header: 'Bloquear Usuario',
        mode: 'ios',
        message:
          '¿Desea bloquear al usuario: ' +
          this.profile.name +
          ' ' +
          this.profile.lastName +
          '?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              console.log('Confirm Cancel: blah');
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
      idContact: this.profile.IdContact,
    };
    this.util.loading18segundos('Bloqueando usuario...');
    this.chatServ.blockUser(data).subscribe(
      (res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Usuario bloqueado con éxito');
        this.goBack();
      },
      (err: any) => {
        this.util.closeLoading();
        this.util.presentToast(err.error.error);
      }
    );
  }
}

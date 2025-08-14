import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams } from '@ionic/angular';
import { Router } from '@angular/router';
import { RedSocialService } from 'src/app/services/red-social.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-privacidad',
  templateUrl: './privacidad.page.html',
  styleUrls: ['./privacidad.page.scss'],
})
export class PrivacidadPage implements OnInit {

  data: any = [];
  response : string = 'exito';

  constructor(public modalController: ModalController,private router: Router,
    private navParams: NavParams,
    private redSocialService: RedSocialService,
    private util: UtilService
  ) { }


  dismiss() {
    // using the injected ModalController this page
    // can "dismiss" itself and optionally pass back data
    this.modalController.dismiss({
      dismissed: true,
    }, this.response);
  }

  ngOnInit() {
    this.data = this.navParams.get('data');
    console.log(this.data);
  }

  updatePostPrivacy(value){
    let data = { id: this.data, private: value };
    this.redSocialService.editPostById(data).subscribe((res: any ) =>
    {
      console.log(res);
      this.dismiss();
    }, (err) => {
      if(err.error === undefined || err.error === null){
        this.util.presentToast('Error de conexión');
      }else
      {
        if(err.error.error == 'Las credenciales no son válidas')
        {
          this.util.presentToast('Los credenciales de login no son válidas , cierre sesión e inicie nuevamente para utilizar las funciones de topmai');
        }
      }
    });
  }

}
